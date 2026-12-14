import { open } from '../vendor/originals.js';
import { Surface } from './surface.js';
import { gameSound } from '../sketches/physics.js';

export class Original {
  constructor(canvas, id, output, seed = Math.random() * 2 ** 32 | 0) {
    this.canvas = canvas;
    this.id = id;
    this.audio = gameSound();
    this.surface = new Surface(canvas, id, output, this.audio);
    this.app = open(id, this.surface, seed);
    this.frames = 0;
    this.tick();
  }

  tick() {
    this.surface.g.resetTransform();
    this.app.tick();
    if (this.tap) {
      // On a touchscreen the reticle needs a physics step to register contacts.
      this.app.mouse(true);
      this.app.mouse(false);
      this.tap = false;
    }
  }

  advance(dt) {
    this.frames += dt * this.surface.fps;
    while (this.frames >= 1) {
      this.frames--;
      this.tick();
    }
  }

  move(p) {
    const { width, height } = this.canvas;
    this.app.move(Math.floor(p.x * width), Math.floor(p.y * height));
  }

  resetBlock() {
    this.app.key(32, true);
    this.tick();
  }

  press(touch) {
    if (touch && this.id === 'angrypigs') {
      if (this.app.gameOver()) {
        this.app.key(32, true);
        this.app.key(32, false);
      } else {
        this.tap = true;
      }
      return;
    }

    this.app.mouse(true);
  }

  release() {
    this.app.mouse(false);
    this.app.key(32, false);
  }

  destroy() {
    this.app.dispose();
    this.audio.dispose();
  }
}
