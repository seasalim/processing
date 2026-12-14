import { gradient } from '../canvas.js';

function block(g, color, x, y, w, h) {
  g.fillStyle = color;
  g.fillRect(x, y, w, h);
}

export function hillside(g, t) {
  g.fillStyle = gradient(g, 350, '#70d9f7', '#ecffdd');
  g.fillRect(0, 0, 768, 384);

  for (let i = 0; i < 5; i++) {
    const x = (i * 208 + 1080 - (t * 22 % 1040)) % 1040 - 160;
    const y = 74 + i % 3 * 46;
    block(g, '#ccf3f2', x, y + 6, 128, 17);
    block(g, '#fffce9', x, y, 128, 16);
    block(g, '#fffce9', x + 16, y - 12, 96, 12);
    block(g, '#fffce9', x + 32, y - 25, 35, 13);
    block(g, '#fffce9', x - 30, y + 10, 22, 6);
  }

  for (let x = 0; x < 768; x += 8) {
    const f = Math.floor;
    const far = 8 * f(32 + 4 * Math.sin(x / 80) + 3 * Math.cos(x / 42));
    const middle = 8 * f(36 + 3 * Math.sin(x / 52) - Math.cos(x / 29));
    const near = 8 * f(40 + 2.5 * Math.cos(x / 80));
    // Overlap by one pixel to avoid hairlines at fractional display scales.
    block(g, '#53bea5', x, far, 9, 352 - far);
    block(g, '#77d17d', x, middle, 9, 352 - middle);
    block(g, '#a1dd6d', x, near, 9, 352 - near);
    block(g, '#9e5440', x, 352, 9, 32);
    block(g, '#d7814d', x, 362, 9, 8 + x % 24 / 2);
    block(g, '#62943c', x, 352, 9, 11 + x % 16 / 2);
    block(g, '#d4f569', x, 352, 9, 7);
  }

  block(g, '#67334a', 677, 344, 46, 8);
  block(g, '#67334a', 673, 339, 54, 5);
}

export function drawPig(g, x, y, angle, size = 1) {
  g.save();
  g.translate(x, y);
  g.scale(size, size);
  g.rotate(angle);
  const outline = '#582843';
  const pink = '#ff9baa';

  for (const ear of [-14, 5]) {
    block(g, outline, ear, -16, 9, 10);
    block(g, pink, ear + 2, -14, 5, 6);
  }

  block(g, outline, -15, -9, 30, 21);
  block(g, outline, -12, -12, 24, 27);
  block(g, '#ef6d89', -10, -10, 20, 23);
  block(g, pink, -13, -7, 26, 17);
  block(g, pink, -10, -10, 20, 21);
  block(g, '#ffccd0', -10, -10, 7, 2);
  block(g, outline, -8, -5, 3, 5);
  block(g, outline, 5, -5, 3, 5);
  block(g, '#ff5c7b', -7, 2, 14, 7);
  block(g, '#862849', -5, 4, 3, 3);
  block(g, '#862849', 2, 4, 3, 3);
  g.restore();
}

export function drawBird(g, x, y, t, size = 1) {
  g.save();
  g.translate(x, y);
  g.scale(size, size);
  const blue = '#312953';
  block(g, blue, 10, -8, 9, 6);
  block(g, blue, -14, -6, 27, 12);
  block(g, blue, -10, -10, 19, 20);
  block(g, '#ffb238', -20, -2, 8, 5);
  block(g, '#fff1c7', -12, 2, 17, 4);
  block(g, '#fff1c7', -9, 5, 11, 3);
  block(g, '#fff', -10, -6, 4, 4);
  const flap = 5 * Math.sin(t * 17);
  block(g, '#6d64b1', -1, -4 - flap, 11, 8);
  block(g, '#837bc7', 3, -7 - flap, 10, 5);
  g.restore();
}
