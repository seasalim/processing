import { clamp, dot, lerp, random, tau } from '../canvas.js';

const { cos, sin, floor, round } = Math;

function blend(day, night, amount) {
  const rgb = day.map((value, i) => round(lerp(value, night[i], amount)));
  return 'rgb(' + rgb.join(',') + ')';
}

function skyline(rng, count, layer) {
  return Array.from({ length: count }, (_, i) => {
    const peak = Math.abs(sin(i * tau / 12 + layer));
    const tall = .075 + peak * .15 + rng() * .16;
    return {
      tall, width: 1 + rng() * .27, pole: rng() > .72,
      roof: rng(), windows: Array.from({ length: 70 }, rng)
    };
  });
}

function buildingsLayer(g, row, w, h, layer, dusk, t) {
  const step = w / (row.length - 1);
  const unit = Math.max(1, round(step * .092));
  const colors = [
    blend([143, 151, 193], [103, 71, 159], dusk),
    blend([100, 125, 169], [58, 45, 116], dusk),
    blend([56, 87, 136], [27, 24, 72], dusk),
    blend([29, 53, 95], [13, 13, 45], dusk)
  ];

  row.forEach((block, i) => {
    const x = round(i * step - step / 2);
    const width = Math.ceil(step * block.width);
    const height = round(h * block.tall * (.88 - layer * .08));
    const top = h - height;
    g.fillStyle = colors[layer];
    g.fillRect(x, top, width, height);

    if (block.roof > .55) g.fillRect(x + 2 * unit, top - 2 * unit, width * .5, 2 * unit);

    if (block.pole) {
      g.fillRect(x + width * .4, top - 8 * unit, unit, 8 * unit);
      g.fillStyle = '#ff9786';
      g.fillRect(x + width * .4, top - 8 * unit, unit, unit);
    }

    if (layer === 0) return;

    for (let y = top + 2 * unit, k = 0; y < h; y += 2.35 * unit) {
      for (let col = 1; col < 9; col += 2, k++) {
        const light = block.windows[k % block.windows.length];
        if (light > dusk * .48 || light < .025 * (sin(t * 2 + i) + 1)) continue;

        g.fillStyle = light < .11 ? '#ffce8e' : light < .27 ? '#db759b' : '#7066ba';
        g.fillRect(x + round(col * width * .1), round(y), unit * 1.15, unit);
      }
    }
  });
}

export function nightfall(format) {
  const rng = random(21);
  const stars = Array.from({ length: 255 }, () => [rng(), rng(), rng()]);
  const rows = [46, 34, 25, 18].map((count, i) => skyline(rng, count, i));
  let dusk = .91;

  function draw({ g, w, h, t, p }, dt) {
    const hero = format === 'hero';
    const wide = hero && w > 565;
    const target = p.active ? p.x : .91 + .085 * sin(t * .28);
    dusk = lerp(dusk, target, dt ? 1 - Math.exp(-7 * dt) : 0);

    const sky = g.createLinearGradient(0, 0, 0, h * .87);
    sky.addColorStop(0, blend([51, 166, 248], [19, 15, 71], dusk));
    sky.addColorStop(.39, blend([108, 212, 252], [82, 53, 162], dusk));
    sky.addColorStop(.69, blend([178, 237, 253], [210, 83, 168], dusk));
    sky.addColorStop(.9, blend([255, 246, 201], [255, 153, 112], dusk));
    g.fillStyle = sky;
    g.fillRect(0, 0, w, h);

    for (const [x, y, size] of stars) {
      const r = (.3 + size ** 4 * 1.4) * clamp(w / 540, .7, 1.6);
      g.globalAlpha = dusk * (.67 + .33 * sin(2.2 * t + 700 * x));
      g.fillStyle = 'white';
      dot(g, x * w, y * h * .74, r * .8);

      if (size > .965) {
        g.fillRect(x * w - .4, y * h * .74 - 2 * r, .8, 4 * r);
        g.fillRect(x * w - 2 * r, y * h * .74 - .4, 4 * r, .8);
      }
    }

    g.globalAlpha = 1;
    const x = w * (wide ? .725 : .64);
    const y = h * ((hero && !wide ? .54 : .31) + .17 * sin(dusk * Math.PI));
    const r = Math.min(h * .17, w * .125);
    const halo = g.createRadialGradient(x, y, r * .88, x, y, r * 2.75);
    halo.addColorStop(0, '#ffad853d');
    halo.addColorStop(1, '#ff887000');
    g.fillStyle = halo;
    g.fillRect(0, 0, w, h);
    g.fillStyle = blend([255, 251, 215], [255, 223, 170], dusk);
    dot(g, x, y, r);

    // Thin banks of cloud drift in front of the moon.
    for (let i = 0; i < 10; i++) {
      const left = ((i * .719 + t * .006) % 1 * 1.5 - .36) * w;
      const top = (.43 + .105 * cos(i * 21)) * h;
      g.fillStyle = i % 2 ? '#ffd9bd42' : '#ffc2df36';
      g.fillRect(left, top, w * (.19 + .1 * sin(i)), Math.max(1, h * .006));
      g.fillRect(left + w * .04, top - h * .009, w * .08, h * .01);
    }

    // One bright moving streak crosses the sky every few seconds.
    const u = (t + .6) % 8;
    if (u < 1.6) {
      const sx = w * (.5 - .24 * u);
      const sy = h * (.06 + .17 * u);
      const trail = g.createLinearGradient(sx, sy, sx + .11 * w, sy - .08 * h);
      trail.addColorStop(0, '#fffdf0');
      trail.addColorStop(1, '#fffdf000');
      g.globalAlpha = dusk * sin(u * Math.PI / 1.6);
      g.strokeStyle = trail;
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(sx, sy);
      g.lineTo(sx + .11 * w, sy - .08 * h);
      g.stroke();
      g.globalAlpha = 1;
    }

    rows.forEach((row, layer) => buildingsLayer(g, row, w, h, layer, dusk, t));
  }

  return { draw };
}

export function buildings() {
  const rng = random(64);
  const stars = Array.from({ length: 130 }, () => [rng(), rng()]);
  let depth = .5;

  function draw({ g, h, w, p, t }, dt) {
    const day = p.active ? 1 - p.x : .32 + .18 * sin(t * .35);
    const target = p.active ? 1 - p.y : .6 + .2 * sin(t * .64);
    depth = lerp(depth, target, 1 - Math.exp(-7 * dt));
    g.fillStyle = blend([46, 37, 128], [173, 207, 255], day);
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#fff7d5';
    for (const [x, y] of stars) dot(g, x * w, y * h, .85);
    dot(g, .788 * w, .21 * h, h * .117);

    const step = w / 26;
    const block = h * .108;
    g.fillStyle = '#181a54';

    for (let i = 0; i < 26; i++) {
      const count = 1 + floor(Math.abs(sin(i * tau / 12)) * (2 + 4 * depth));
      const x = i * step;
      const y = h - block * count;
      g.fillStyle = '#181a54';
      g.fillRect(x, y, step + 1, h - y);
      g.fillStyle = '#ffbc76';

      for (let j = 0; j < count; j++) {
        g.fillRect(x + step * .18, y + block * (j + .16), step * .64, block * .68);
      }
    }
  }

  return { draw };
}
