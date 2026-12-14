import { clamp, dot, gradient, lerp, random, tau } from '../canvas.js';

const { sin, cos, floor, min, max, PI } = Math;

function filmGrain() {
  const sheet = document.createElement('canvas');
  sheet.width = sheet.height = 256;
  const g = sheet.getContext('2d');
  const pixels = g.createImageData(256, 256);
  const rng = random(16);

  for (let i = 0; i < pixels.data.length; i += 4) {
    const grey = floor(rng() * 256);
    pixels.data.set([grey, grey, grey, 45], i);
  }

  g.putImageData(pixels, 0, 0);
  return g.createPattern(sheet, 'repeat');
}

export function smpte(format) {
  const grain = filmGrain();
  let seconds = format === 'play' ? 0 : 3.41;

  function draw({ g, w, h, p }, dt) {
    if (!p.down) seconds += dt;
    const frame = floor(seconds * 24);
    const shift = sin(frame * 543);
    const radius = min(h * .406, w * .38);
    const angle = seconds % 1 * tau;

    g.fillStyle = '#f9c26c';
    g.fillRect(0, 0, w, h);
    g.translate(w / 2 + shift * .8, h / 2 + cos(frame * 32) * .85);
    g.beginPath();
    g.moveTo(0, 0);
    g.arc(0, 0, w + h, -PI / 2, angle - PI / 2);
    g.fillStyle = '#c6733d99';
    g.fill();
    g.strokeStyle = '#3e291f';
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(-w, 0);
    g.lineTo(w, 0);
    g.moveTo(0, -h);
    g.lineTo(0, h);
    g.moveTo(0, 0);
    g.lineTo(w * sin(angle), -w * cos(angle));
    g.stroke();

    g.strokeStyle = '#fff3cc';
    g.lineWidth = max(1.8, radius * .022);
    for (const r of [radius, radius * .88]) {
      g.beginPath();
      g.arc(0, 0, r, 0, tau);
      g.stroke();
    }

    g.fillStyle = '#231b1a';
    g.textAlign = 'center';
    g.font = '600 ' + radius * 1.56 + 'px "DM Sans", sans-serif';
    g.fillText(10 - floor(seconds) % 11, 0, radius * .55, radius * 1.36);

    const shade = g.createRadialGradient(0, 0, radius * .7, 0, 0, .59 * w);
    shade.addColorStop(0, '#69431900');
    shade.addColorStop(1, '#60210e63');
    g.fillStyle = shade;
    g.fillRect(-w, -h, w * 2, h * 2);
    g.fillStyle = '#36150533';
    g.fillRect(-.4 * w + shift, -h, .9, 2 * h);
    g.fillRect(.26 * w + sin(frame), -h, .6, 2 * h);
    g.translate(shift * 120, 0);
    g.fillStyle = grain;
    g.fillRect(-w - 128, -h, w * 2 + 256, h * 2);
  }

  return { draw };
}

export function lights() {
  const rng = random(32);
  const stars = Array.from({ length: 132 }, () => [rng(), rng(), rng()]);

  function draw({ g, w, h, t, p }) {
    g.fillStyle = gradient(g, h, '#251741', '#553279', '#f88882');
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#ffe4be';
    for (const [x, y, size] of stars) dot(g, x * w, y * h, .4 + size * .65);
    const radius = min(w * .39, h * .65);
    g.save();
    g.translate(w * .5, h * (.52 + .045 * sin(t * 1.8)));
    g.rotate(-.115 + .04 * sin(t));
    g.scale(radius / 240, radius / 240);

    function oval(x, y, a, b, fill) {
      g.fillStyle = fill;
      g.beginPath();
      g.ellipse(x, y, a, b, 0, 0, tau);
      g.fill();
    }

    oval(0, -55, 112, 82, '#18143f');
    oval(0, -59, 105, 72, '#86ede3');
    oval(-33, -88, 46, 15, '#d4f5eb');
    oval(0, 10, 236, 82, '#1d1a44');
    oval(0, -4, 236, 75, '#ab89ed');
    oval(0, -12, 222, 61, '#573880');

    for (let i = 0; i < 10; i++) {
      const x = (i - 4.5) * 44;
      const amount = .5 + .5 * cos(i * .77 - t * tau);
      g.shadowColor = '#ffbf59';
      g.shadowBlur = amount * 23;
      g.fillStyle = 'hsl(' + (29 + amount * 25) + ' 100% ' + (52 + amount * 37) + '%)';
      dot(g, x, -8, 13);
    }

    g.restore();

    if (p.down) {
      g.fillStyle = '#fff0d8';
      dot(g, p.x * w, p.y * h, .1 * h);
    }
  }

  return { draw };
}

export function merge(format) {
  const rows = [[5, 10, 25], [1, 15, 30]];
  const next = [0, 0];
  const moves = [];
  let seconds = format === 'play' ? 0 : 2.85;

  while (next[0] < rows[0].length || next[1] < rows[1].length) {
    const a = rows[0][next[0]] ?? Infinity;
    const b = rows[1][next[1]] ?? Infinity;
    const row = a <= b ? 0 : 1;
    moves.push({ row, index: next[row]++, value: min(a, b) });
  }

  function draw({ g, w, h }, dt) {
    seconds += dt;
    const phase = (format === 'card' ? seconds % 6.5 : seconds) / .72;
    g.fillStyle = '#eaeafd';
    g.fillRect(0, 0, w, h);
    const size = min(w / 7.65, h / 4.3);
    g.translate(w / 2, h / 2);
    g.scale(size, size);
    g.font = '600 .47px "DM Sans", sans-serif';
    g.textAlign = 'center';

    function slot(x, y, color) {
      g.fillStyle = color;
      g.beginPath();
      g.roundRect(x - .43, y - .43, .86, .86, .14);
      g.fill();
    }

    moves.forEach(({ row, index }, i) => {
      slot(index - 1, (row - 1.35) * 1.05, '#d8d9f6');
      slot(i - 2.5, 1.22, '#d8d9f6');
    });

    moves.forEach(({ row, index, value }, i) => {
      const fraction = clamp((phase - i - .55) * 1.5);
      const u = fraction * fraction * (3 - 2 * fraction);
      const x = lerp(index - 1, i - 2.5, u);
      const y = lerp((row - 1.35) * 1.05, 1.22, u);
      slot(x, y, row === 0 ? '#4d54cd' : '#ff925a');
      g.fillStyle = row === 0 ? 'white' : '#301d40';
      g.fillText(value, x, y + .165);
    });
  }

  return { draw, press() { seconds = 0; } };
}

export const harbor = new Image();

export function loadHarbor() {
  if (!harbor.naturalWidth) harbor.src = 'art/harbor.jpg';
  return harbor.decode();
}

export function loupe(format, redraw) {
  const image = format === 'play' ? harbor : new Image();

  if (format === 'card') {
    image.onload = () => redraw();
    image.src = 'art/harbor-preview.webp';
  }

  function draw({ g, w, h, t, p }) {
    g.fillStyle = '#91d7dc';
    g.fillRect(0, 0, w, h);
    if (!image.naturalWidth) return;

    const r = min(h, w) * .225;
    const x = (p.active ? p.x : .45 + .21 * sin(.5 * t)) * w;
    const y = (p.active ? p.y : .47 + .22 * sin(.69 * t)) * h;
    g.drawImage(image, 0, 0, w, h);
    g.save();
    g.beginPath();
    g.arc(x, y, r, 0, tau);
    g.clip();
    g.drawImage(image, -3 * x, -3 * y, 4 * w, 4 * h);
    g.restore();
    g.strokeStyle = '#f7f6ed';
    g.lineWidth = r * .075;
    g.stroke();
    g.lineWidth = r * .068;
    g.beginPath();
    g.arc(x, y, r * 1.055, 0, tau);
    g.shadowBlur = r * .15;
    g.shadowColor = '#000d';
    g.strokeStyle = '#14202c';
    g.stroke();
  }

  return { draw };
}
