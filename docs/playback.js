import { Clock, View, clamp, motion, track } from './canvas.js';

// A player keeps its place when you switch editions. Only visible panes advance.
export class Playback {
  constructor(sketch, panels) {
    this.sketch = sketch;
    this.panels = panels;
    this.p = { x: .5, y: .5, active: false, down: false };
    this.paused = motion.matches;
    this.clock = new Clock(panels.container, dt => {
      this.original?.advance(dt);
      this.remix?.advance(dt);
    });
  }

  get original() { return this.mode === 'reimagined' ? null : this.archive; }
  get remix() { return this.mode === 'original' ? null : this.modern; }

  // Defer the Java module, full-size photograph and Planck until actually needed.
  async prepare(mode) {
    this.clock.run(false);
    this.release();
    if (this.sound) this.toggleSound();
    const { id, load } = this.sketch;
    const [module] = await Promise.all([
      mode !== 'reimagined' && import('./originals/player.js'),
      (mode !== 'original' || id === 'loupe') && load?.()
    ]);
    return module;
  }

  show(mode, module) {
    this.mode = mode;
    const { id, make } = this.sketch;
    const { original, stage, output } = this.panels;
    if (mode !== 'reimagined' && !this.archive) {
      this.archive = new module.Original(original, id, output);
      if (this.p.active) this.archive.move(this.p);
    }
    if (mode !== 'original') {
      this.modern ??= new View(stage, make, 'play');
      this.modern.p = this.p;
      this.modern.fit();
      this.modern.draw();
    }
    this.pause(this.paused);
  }

  pause(value) {
    this.paused = value;
    this.clock.run(!value);
  }

  toggleSound() {
    // In Compare use one audio track to avoid playing every shot twice.
    this.sound = this.original ? this.original.audio.toggle() : this.remix.scene.toggleSound();
    return this.sound;
  }

  move(event) {
    track(this.p, event.currentTarget, event);
    this.original?.move(this.p);
    if (this.paused) this.remix?.draw();
  }

  arrow(event) {
    const step = event.shiftKey ? .1 : .025;
    const { p } = this;
    p.active = true;
    p.x = clamp(p.x + (event.key === 'ArrowRight' ? step : event.key === 'ArrowLeft' ? -step : 0));
    p.y = clamp(p.y + (event.key === 'ArrowDown' ? step : event.key === 'ArrowUp' ? -step : 0));
    this.original?.move(p);
    if (this.paused) this.remix?.draw();
  }

  press(input) {
    if (!this.p.active) {
      this.p.active = true;
      this.original?.move(this.p);
    }
    this.p.down = true;
    if (this.sketch.id === 'box2dtest') {
      if (input !== 'mouse' || this.mode === 'compare') this.original?.resetBlock();
    } else if (input === ' ' && this.sketch.id === 'angrypigs') {
      this.original?.app.key(32, true);
    } else {
      this.original?.press(input === 'touch' || input === 'pen');
    }
    this.remix?.scene.press?.(this.p);
    this.remix?.draw();
  }

  release() {
    this.p.down = false;
    this.original?.release();
    if (this.paused) this.remix?.draw();
  }

  destroy() {
    this.clock.destroy();
    this.archive?.destroy();
    this.modern?.destroy();
  }
}
