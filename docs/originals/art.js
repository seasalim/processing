import { dot, gradient, random, tau } from '../canvas.js';
import { drawBird, drawPig } from '../sketches/farm.js';
import { harbor } from '../sketches/studies.js';

function sprite(width, height, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext('2d'));
  return canvas;
}

function sky(g) {
  const rng = random(2015);
  g.fillStyle = gradient(g, 352, '#091128', '#1b1c43', '#744174', '#ff955c');
  g.fillRect(0, 0, 768, 384);
  for (let i = 0; i < 122; i++) {
    const x = Math.floor(768 * rng());
    const y = 32 + Math.floor(233 * rng());
    g.fillStyle = i % 5 === 0 ? '#ffdfa2' : '#ffffff7c';
    g.fillRect(x, y, 2, 2);
    if (i % 11 === 0) {
      g.fillRect(x - 2, y, 6, 2);
      g.fillRect(x, y - 2, 2, 6);
    }
  }

  g.fillStyle = '#ffdf98';
  for (let y = -27; y < 28; y += 3) {
    const half = 3 * Math.round(Math.sqrt(28 ** 2 - y ** 2) / 3);
    g.fillRect(616 - half, 93 + y, half * 2, 3);
  }

  for (let x = 0; x < 768; x += 4) {
    const ridge = 4 * Math.floor(9 * Math.sin(x / 57) + 2 * Math.sin(x / 17));
    g.fillStyle = '#462951';
    g.fillRect(x, 271 - ridge, 4, 155);
    g.fillStyle = '#272145';
    g.fillRect(x, 298 + ridge, 4, 100);
    g.fillStyle = '#131935';
    g.fillRect(x, 329 - 4 * Math.floor(3.2 * Math.sin(x / 53)), 4, 99);

    if (x % 24 === 0) {
      const top = 263 + 4 * Math.floor(15 * rng());
      for (let i = 0; i < 13; i++) {
        const half = 2 + 4 * Math.floor(i / 3);
        g.fillRect(x - half, top + i * 4, half * 2, 4);
      }
    }

    g.fillStyle = '#3b3052';
    g.fillRect(x, 352, 4, 32);
    g.fillStyle = '#87506a';
    g.fillRect(x, 358, 4, 4 + 4 * Math.floor(3 * rng()));
    g.fillStyle = '#ffac69';
    g.fillRect(x, 352, 4, 6);
  }
}

function clouds(g) {
  for (let i = 0; i < 8; i++) {
    const x = i * 192 + 14;
    const y = 134 + i % 4 * 35;
    g.fillStyle = '#e28daf59';
    g.fillRect(x, y, 116, 8);
    g.fillRect(x + 26, y - 8, 52, 8);
    g.fillRect(x + 38, y - 16, 24, 8);
    g.fillStyle = '#bb5c925e';
    g.fillRect(x + 12, y + 8, 124, 4);
    g.fillRect(x - 6, y + 16, 42, 4);
  }
}

function reticle(g) {
  for (const [color, width] of [['#151631', 4], ['#fff7b3', 2]]) {
    g.strokeStyle = color;
    g.lineWidth = width;
    g.beginPath();
    g.arc(45, 45, 40, 0, tau);
    for (let i = 0; i < 4; i++) {
      const x = Math.cos(i * tau / 4);
      const y = Math.sin(i * tau / 4);
      g.moveTo(45 + 34 * x, 45 + 34 * y);
      g.lineTo(45 + 45 * x, 45 + 45 * y);
    }
    g.stroke();
  }
  g.fillStyle = 'white';
  dot(g, 45, 45, 2);
}

function bird(g, hit) {
  g.shadowBlur = 3;
  g.shadowColor = '#ffd075';
  if (hit) {
    g.translate(21, 15);
    g.scale(1, -1);
    g.translate(-21, -15);
  }
  drawBird(g, 21, 15, .36);
  if (hit) {
    g.shadowBlur = 0;
    g.fillStyle = '#ff794c';
    g.fillRect(11, 9, 4, 4);
  }
}

// The archived filenames are keys only. All art is local to this sketchbook.
export function gameArt() {
  return {
    'bg.jpg': sprite(768, 384, sky),
    'clouds.png': sprite(1536, 272, clouds),
    'pig.png': sprite(32, 32, g => drawPig(g, 16, 16, 0)),
    'bird.png': sprite(42, 30, g => bird(g, false)),
    'hitbird.png': sprite(42, 30, g => bird(g, true)),
    'reticle.png': sprite(90, 90, reticle),
    'nest.png': sprite(54, 12, g => {
      g.fillStyle = '#572849';
      g.fillRect(0, 0, 54, 6);
      g.fillRect(5, 6, 44, 6);
      g.fillStyle = '#d57b4b';
      for (let x = 2; x < 54; x += 9) g.fillRect(x, 2, 7, 4);
    })
  };
}

// Java2D's smooth() uses bicubic interpolation at pixel centers. Browsers
// otherwise average a larger neighborhood and soften the details under the lens.
function cubic(a, b, c, d, t) {
  return b + .5 * t * (c - a + t * (2*a - 5*b + 4*c - d + t * (3*(b - c) + d - a)));
}

function harborPixels(g) {
  const { width, height } = g.canvas;
  const w = harbor.naturalWidth, h = harbor.naturalHeight;
  const original = sprite(w, h, ctx => ctx.drawImage(harbor, 0, 0));
  const src = original.getContext('2d').getImageData(0, 0, w, h).data;
  const result = g.createImageData(width, height);
  const row = (x, y, k, f) => {
    const start = 4 * w * Math.max(0, Math.min(h - 1, y)) + k;
    const at = i => src[start + 4 * Math.max(0, Math.min(w - 1, i))];
    return cubic(at(x - 1), at(x), at(x + 1), at(x + 2), f);
  };
  for (let y = 0; y < height; y++) {
    const v = (y + .5) * h / height - .5;
    const j = Math.floor(v);
    for (let x = 0; x < width; x++) {
      const u = (x + .5) * w / width - .5;
      const i = Math.floor(u);
      const dest = 4 * (y * width + x);
      for (let k = 0; k < 3; k++) {
        result.data[dest + k] = cubic(row(i, j - 1, k, u - i), row(i, j, k, u - i),
          row(i, j + 1, k, u - i), row(i, j + 2, k, u - i), v - j);
      }
      result.data[dest + 3] = 255;
    }
  }
  g.putImageData(result, 0, 0);
}

let sampledHarbor;

export function media(id) {
  if (id === 'angrypigs') return gameArt();
  if (id !== 'loupe') return {};
  return {
    'image.jpg': sampledHarbor ??= sprite(640, 480, harborPixels),
    'smallmask.jpg': sprite(50, 50, g => dot(g, 25, 25, 25)),
    sample: sprite(50, 50, () => {})
  };
}
