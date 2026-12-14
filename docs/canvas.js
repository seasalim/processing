export const motion = matchMedia('(prefers-reduced-motion: reduce)');
export const tau = 2 * Math.PI;
export const clamp = (v, low = 0, high = 1) => Math.min(high, Math.max(low, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const two = n => String(n).padStart(2, '0');

export function random(seed) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

export function dot(g, x, y, radius) {
  g.beginPath();
  g.arc(x, y, radius, 0, tau);
  g.fill();
}

export function gradient(g, h, ...colors) {
  const ramp = g.createLinearGradient(0, 0, 0, h);
  colors.forEach((color, i) => ramp.addColorStop(i / (colors.length - 1), color));
  return ramp;
}

// Both panes in the player get the same elapsed time, even on high-refresh screens.
export class Clock {
  constructor(element, advance) {
    this.advance = advance;
    this.intersect = new IntersectionObserver(entries => {
      this.visible = entries.at(-1).isIntersecting;
      this.schedule();
    });
    this.intersect.observe(element);
    this.visibilityChanged = () => this.schedule();
    document.addEventListener('visibilitychange', this.visibilityChanged);
  }

  schedule() {
    cancelAnimationFrame(this.raf);
    if (!this.visible || !this.playing || document.hidden) return;

    let last = performance.now();
    const tick = now => {
      const dt = Math.min(.067, (now - last) / 1000);
      if (dt >= 1 / 65) {
        this.advance(dt);
        last = now;
      }
      this.raf = requestAnimationFrame(tick);
    };
    this.raf = requestAnimationFrame(tick);
  }

  run(playing) {
    this.playing = playing;
    this.schedule();
  }

  destroy() {
    this.playing = false;
    cancelAnimationFrame(this.raf);
    this.intersect.disconnect();
    document.removeEventListener('visibilitychange', this.visibilityChanged);
  }
}

export function track(p, canvas, event) {
  const box = canvas.getBoundingClientRect();
  p.x = clamp((event.clientX - box.left) / box.width);
  p.y = clamp((event.clientY - box.top) / box.height);
  p.active = true;
}

// The reimagined sketches draw in CSS pixels. Coordinates stay normalized on resize.
export class View {
  constructor(canvas, make, format) {
    this.canvas = canvas;
    this.format = format;
    this.g = canvas.getContext('2d', { alpha: false });
    this.p = { x: .5, y: .5, active: false, down: false };
    this.t = 0;
    this.scene = make(format, () => this.draw());
    this.resize = new ResizeObserver(() => this.fit());
    this.resize.observe(canvas);
    this.fit();
  }

  fit() {
    const { clientWidth: w, clientHeight: h } = this.canvas;
    if (!w || !h || this.disposed) return;

    const ratio = Math.min(devicePixelRatio, 2, Math.sqrt(2600000 / (w * h)));
    if (this.w === w && this.h === h && this.ratio === ratio) return;

    this.ratio = ratio;
    this.w = w;
    this.h = h;
    this.canvas.width = Math.round(w * ratio);
    this.canvas.height = Math.round(h * ratio);
    this.g.setTransform(this.canvas.width / w, 0, 0, this.canvas.height / h, 0, 0);
    this.draw();
  }

  draw(dt = 0) {
    if (this.disposed || !this.w) return;

    this.g.save();
    this.scene.draw(this, dt);
    this.g.restore();
  }

  advance(dt) {
    this.t += dt;
    this.draw(dt);
  }

  run(playing) {
    this.clock ??= new Clock(this.canvas, dt => this.advance(dt));
    this.clock.run(playing);
  }

  track(event) {
    track(this.p, this.canvas, event);
  }

  destroy() {
    this.disposed = true;
    this.clock?.destroy();
    this.resize.disconnect();
    this.scene.dispose?.();
  }
}

export function setButton(button, icon, label) {
  button.querySelector('use').setAttribute('href', '#' + icon);
  button.setAttribute('aria-label', label);
  button.title = label;
}
