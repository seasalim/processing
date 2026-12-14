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

// All sketches draw in CSS pixels. Pointer coordinates stay normalized across resizes.
export class View {
  constructor(canvas, make, format) {
    this.canvas = canvas;
    this.format = format;
    this.g = canvas.getContext('2d', { alpha: false });
    this.p = { x: .5, y: .5, active: false, down: false };
    this.t = 0;
    this.scene = make(format, () => this.draw());
    this.events = new AbortController();
    this.resize = new ResizeObserver(() => this.fit());
    this.resize.observe(canvas);
    this.intersect = new IntersectionObserver(entries => {
      this.visible = entries.at(-1).isIntersecting;
      this.schedule();
    });
    this.intersect.observe(canvas);
    this.listen(document, 'visibilitychange', () => this.schedule());
    this.fit();
  }

  listen(target, type, listener) {
    target.addEventListener(type, listener, { signal: this.events.signal });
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

  schedule() {
    cancelAnimationFrame(this.raf);
    if (!this.visible || !this.playing || document.hidden || this.disposed) return;

    let last = performance.now();
    const tick = now => {
      const dt = Math.min(.067, (now - last) / 1000);
      if (dt >= 1 / 65) {
        this.t += dt;
        this.draw(dt);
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

  track(event) {
    const box = this.canvas.getBoundingClientRect();
    this.p.x = clamp((event.clientX - box.left) / box.width);
    this.p.y = clamp((event.clientY - box.top) / box.height);
    this.p.active = true;
  }

  destroy() {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    this.events.abort();
    this.intersect.disconnect();
    this.resize.disconnect();
    this.scene.dispose?.();
  }
}

export function setButton(button, icon, label) {
  button.querySelector('use').setAttribute('href', '#' + icon);
  button.setAttribute('aria-label', label);
  button.title = label;
}
