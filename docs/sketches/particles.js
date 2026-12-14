import { clamp, dot, gradient, lerp, random } from '../canvas.js';

const { sin, cos, PI } = Math;

function glow(g, x, y, r, color) {
  const light = g.createRadialGradient(x, y, 0, x, y, r);
  light.addColorStop(0, color);
  light.addColorStop(1, 'transparent');
  g.fillStyle = light;
  g.fillRect(x - r, y - r, r * 2, r * 2);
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
