import { tau } from '../canvas.js';
import { media } from './art.js';

// The Java sketch owns its coordinates, drawing order and frame rate. Keep the
// native bitmap at size(w,h) between frames, including when the player resizes.
export class Surface {
  constructor(canvas, id, output, audio) {
    this.g = canvas.getContext('2d', { alpha: false });
    this.art = media(id);
    this.output = output;
    this.audio = audio;
    this.colors = new Map();
    this.styles = [];
    this.paint = 3;
  }

  size(w, h) {
    const g = this.g;
    g.canvas.width = w;
    g.canvas.height = h;
    g.lineCap = 'round';
    g.lineJoin = 'miter';
    g.fillStyle = 'white';
    g.strokeStyle = 'black';
    this.background(204);
  }

  frameRate(fps) { this.fps = fps; }

  background(gray) {
    const g = this.g;
    g.save();
    g.resetTransform();
    g.fillStyle = `rgb(${gray},${gray},${gray})`;
    g.fillRect(0, 0, g.canvas.width, g.canvas.height);
    g.restore();
  }

  color(argb) {
    // The two particle sketches select from the same thousand fills every frame.
    let css = this.colors.get(argb);
    if (css === undefined) {
      const rgb = argb & 0xffffff;
      css = '#' + rgb.toString(16).padStart(6, '0') + (argb >>> 24).toString(16).padStart(2, '0');
      this.colors.set(argb, css);
    }
    return css;
  }

  fill(argb) {
    this.paint = (this.paint & 2) | (argb ? 1 : 0);
    if (argb) this.g.fillStyle = this.color(argb);
  }

  stroke(argb) {
    this.paint = (this.paint & 1) | (argb ? 2 : 0);
    if (argb) this.g.strokeStyle = this.color(argb);
  }

  weight(w) { this.g.lineWidth = w; }

  point(x, y) { this.line(x, y, x + .0001, y); }

  line(x1, y1, x2, y2) {
    if (!(this.paint & 2)) return;
    const g = this.g;
    g.beginPath();
    g.moveTo(x1, y1);
    g.lineTo(x2, y2);
    g.stroke();
  }

  rect(x, y, w, h) {
    if (this.paint & 1) this.g.fillRect(x, y, w, h);
    if (this.paint & 2) this.g.strokeRect(x, y, w, h);
  }

  ellipse(x, y, w, h) {
    const g = this.g;
    g.beginPath();
    g.ellipse(x, y, w / 2, h / 2, 0, 0, tau);
    if (this.paint & 1) g.fill();
    if (this.paint & 2) g.stroke();
  }

  arc(x, y, w, h, start, end) {
    const g = this.g;
    g.beginPath();
    g.moveTo(x, y);
    g.ellipse(x, y, w / 2, h / 2, 0, start, end);
    g.fill();
  }

  save() {
    this.styles.push(this.paint);
    this.g.save();
  }

  restore() {
    this.paint = this.styles.pop();
    this.g.restore();
  }

  translate(x, y) { this.g.translate(x, y); }
  rotate(angle) { this.g.rotate(angle); }
  align(center) { this.g.textAlign = center ? 'center' : 'left'; }
  font(size, arcade) {
    this.g.font = arcade ? `bold ${size}px monospace` : `${size * .90}px Arial, sans-serif`;
  }
  text(value, x, y) { this.g.fillText(value, x, y); }

  imageWidth(id) { return this.art[id].width; }
  imageHeight(id) { return this.art[id].height; }
  image(id, x, y, w, h) { this.g.drawImage(this.art[id], x, y, w, h); }

  sample(x, y, w, h) {
    const g = this.art.sample.getContext('2d');
    g.clearRect(0, 0, w, h);
    g.drawImage(this.g.canvas, x, y, w, h, 0, 0, w, h);
  }

  mask(id) {
    const g = this.art.sample.getContext('2d');
    g.save();
    g.globalCompositeOperation = 'destination-in';
    g.drawImage(this.art[id], 0, 0);
    g.restore();
  }

  sound(id) {
    if (id === 'launch.mp3') this.audio.tone(330, 880, .24);
    if (id === 'fire.mp3') this.audio.tone(900, 500, .085);
    if (id === 'die.mp3') this.audio.tone(300, 70, .45);
  }
}
