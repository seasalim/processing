import { clamp, dot, gradient, lerp, random, tau } from '../canvas.js';

const { sin, cos, PI } = Math;

function glow(g, x, y, r, color) {
  const light = g.createRadialGradient(x, y, 0, x, y, r);
  light.addColorStop(0, color);
  light.addColorStop(1, 'transparent');
  g.fillStyle = light;
  g.fillRect(x - r, y - r, r * 2, r * 2);
}

// Phase-shifted sine curves share a continuous spectrum and a thousand moving lights.
export function harmonic(format) {
  const rng = random(2015);
  const dust = Array.from({ length: 255 }, () => [rng(), rng(), rng()]);
  const lines = format === 'card' ? 50 : 64;
  const segments = format === 'card' ? 110 : 180;
  const xs = new Float32Array(segments);
  const ys = new Float32Array(segments);
  const backdrop = document.createElement('canvas');
  let bend = 0;
  let twist = 0;
  let tension = 0;

  function draw({ g, w, h, p, t }, dt) {
    const hero = format === 'hero';
    const narrow = hero && w <= 565;
    const medium = hero && !narrow && w < 865;
    const cx = w * (medium ? .73 : hero && !narrow ? .684 : .5);
    const cy = h * (narrow ? .657 : hero ? .488 : .5);
    const rx = Math.min(w * (medium ? .218 : hero && !narrow ? .258 : .42), h * 1.07);
    const ry = Math.min(h * (narrow ? .179 : .38), rx * .65);
    const speed = 1 - Math.exp(-dt * 4);
    bend = lerp(bend, p.active ? (p.x - .5) * 1.3 : 0, speed);
    twist = lerp(twist, p.active ? (p.y - .5) * 1.4 : 0, speed);
    tension = lerp(tension, p.down ? 1 : 0, speed);

    if (backdrop.width !== w || backdrop.height !== h) {
      backdrop.width = w;
      backdrop.height = h;
      const bg = backdrop.getContext('2d');
      bg.fillStyle = '#080913';
      bg.fillRect(0, 0, w, h);
      glow(bg, cx - rx * .55, cy - ry * .13, rx * .95, '#063952a0');
      glow(bg, cx + rx * .22, cy, rx * 1.05, '#43175b91');
      glow(bg, cx + rx * .73, cy + ry * .1, rx * .7, '#51233385');
    }

    g.drawImage(backdrop, 0, 0);
    g.fillStyle = '#dbf5ff';
    for (const [x, y, size] of dust) {
      g.globalAlpha = .06 + .43 * size * size * (.72 + .28 * sin(t + x * 62));
      dot(g, x * w, (y * h + 2 * sin(t * .25 + x * 40)), .25 + size * .74);
    }

    g.globalAlpha = 1;
    g.translate(cx, cy);
    const spectrum = g.createLinearGradient(-rx, 0, rx, 0);
    const colors = ['#41ffe5', '#23dfff', '#5286ff', '#a774ff', '#f171ee', '#ff617e', '#ffbc60'];
    colors.forEach((color, i) => spectrum.addColorStop(i / (colors.length - 1), color));
    g.strokeStyle = spectrum;
    g.fillStyle = spectrum;
    g.globalCompositeOperation = 'lighter';
    const phase = .22 * t;
    const sweep = .4 * sin(phase) + bend;
    const fold = .3 * cos(phase * 1.1) + twist;

    for (let j = 0; j < lines; j++) {
      const u = 2 * j / (lines - 1) - 1;
      const offset = u * (1.08 + .22 * cos(phase) - tension * .55);
      const drift = sin(phase * 1.7 + 2.7 * u) * .26;
      g.beginPath();

      for (let k = 0; k < segments; k++) {
        const a = tau * k / segments;
        const x = cos(a + sweep * .15) * (.89 + u * .105)
          + .11 * cos(3 * a - offset - phase) + .065 * sin(2 * a + phase);
        const y = .7 * sin(2 * a + offset + sweep)
          + .19 * sin(3 * a - offset + fold + tension * 2) - .23 * cos(a + drift)
          + .12 * sin(a + offset * 2 + phase) + .06 * u;

        xs[k] = rx * x;
        ys[k] = ry * y;
        g.lineTo(xs[k], ys[k]);
      }

      g.closePath();
      g.lineWidth = format === 'card' ? .58 : .86;
      g.globalAlpha = .22 + .25 * (.5 + .5 * cos(14 * u + phase * 2));
      g.stroke();

      const count = Math.ceil((1000 - j) / lines);
      g.globalAlpha = .94;
      for (let i = 0; i < count; i++) {
        const position = (i / count + j * .618 + t * (.02 + j * .00007)) % 1 * segments;
        const k = Math.floor(position);
        const next = (k + 1) % segments;
        const x = lerp(xs[k], xs[next], position - k);
        const y = lerp(ys[k], ys[next], position - k);
        const r = .48 + .98 * (.5 + .5 * sin(i + 21 * j + t * 1.8));
        dot(g, x, y, format === 'card' ? r * .51 : r);
      }
    }
  }

  return { draw };
}

export function rain(format) {
  const rng = random(48);
  const drops = Array.from({ length: 1000 }, () => [rng(), rng(), rng(), rng()]);
  let wind = -.2;
  let offset = 0;

  function draw({ g, w, h, p, t }, dt) {
    const target = p.down ? (p.x - .5) * 1.6 : format === 'play' ? 0 : -.27;
    wind = lerp(wind, target, 1 - Math.exp(-dt * 4.2));
    offset += wind * dt;
    g.fillStyle = gradient(g, h, '#071435', '#123c8a', '#1769bb');
    g.fillRect(0, 0, w, h);
    glow(g, w * .77, h * .87, h * .9, '#77fffd79');
    glow(g, w * .25, h * .72, h * .79, '#7754ef96');
    g.globalCompositeOperation = 'lighter';

    for (const [u, v, z, hue] of drops) {
      const speed = .22 + z * z * .98;
      const y = ((v + t * speed) % 1 * 1.35 - .18) * h;
      const x = ((u + offset * speed * h / w) % 1 + 1) % 1 * w;
      const length = (.01 + z ** 3 * .19) * h;
      g.globalAlpha = .1 + z ** 3 * .64;
      g.strokeStyle = hue < .66 ? '#63c9ff' : '#9072f6';
      g.lineWidth = .4 + z ** 4 * w * .0026;
      g.beginPath();
      g.moveTo(x - length * wind, y - length);
      g.lineTo(x, y);
      g.stroke();

      if (hue < .08) {
        g.fillStyle = '#8fdbff';
        g.globalAlpha *= .48;
        dot(g, x, y, z * h * .015 + 1);
      }
    }
  }

  return { draw };
}

export function circle(format) {
  function draw({ g, w, h, p, t }) {
    const hero = format === 'hero';
    const wide = hero && w > 565;
    const radius = Math.min(w * (wide ? .24 : .42), h * (hero && !wide ? .21 : .413));
    const count = p.active ? 14 + Math.round(p.x * 96) : 62;
    const twist = p.active ? (p.y - .5) * 5 : 1.3;

    g.fillStyle = hero ? '#251121' : '#ff6d39';
    g.fillRect(0, 0, w, h);
    g.translate(w * (wide ? .692 : .5), h * (hero && !wide ? .68 : .5));
    g.rotate(-.65 + .2 * sin(t * .3));

    for (let ring = 0; ring < 29; ring++) {
      const f = ring / 28;
      const r = radius * (1 - .7 * f);
      const angle = t * .45 + f * twist;
      const dx = .69 * f * radius * cos(angle);
      const dy = .69 * f * radius * sin(angle);
      g.fillStyle = hero ? '#ff8160' : '#311425';

      // Use both roots of the circle equation as in the Processing sketch.
      for (let i = 0; i < count; i++) {
        const x = r * cos((i + .5) * PI / count);
        const y = Math.sqrt(Math.max(0, r * r - x * x));
        const size = clamp(radius * .86 / count, .55, radius * .025) * (1 - f * .5);
        dot(g, dx + x, dy + y, size);
        dot(g, dx + x, dy - y, size);
      }
    }

    g.fillStyle = '#ffedc9';
    dot(g, .69 * radius * cos(t * .45 + twist), .69 * radius * sin(t * .45 + twist), radius * .225);
  }

  return { draw };
}
