package processing.core;

// This is just the drawing API used by the eleven sketches and Fisica.
public class PGraphics implements PConstants {
  public Surface surface;
  private boolean centered;

  private static int channel(float value) {
    return Math.min(255, Math.max(0, (int)value));
  }

  public int color(float r, float g, float b, float a) {
    return channel(a) << 24 | channel(r) << 16 | channel(g) << 8 | channel(b);
  }

  public int color(float r, float g, float b) { return color(r, g, b, 255); }
  public int color(float value, float a) { return color(value, value, value, a); }
  public int color(float value) { return color(value, 255); }
  public int color(int value) { return value >= 0 && value <= 255 ? color((float)value) : value; }

  public void background(int value) { surface.background(value); }
  public void fill(int value) { surface.fill(color(value)); }
  public void fill(float gray) { surface.fill(color(gray)); }
  public void fill(int value, float a) { surface.fill(color(value, a)); }
  public void fill(float r, float g, float b, float a) { surface.fill(color(r, g, b, a)); }
  public void noFill() { surface.fill(0); }
  public void noStroke() { surface.stroke(0); }
  public void stroke(int value) { surface.stroke(color(value)); }
  public void stroke(int value, float a) { surface.stroke(color(value, a)); }
  public void stroke(float r, float g, float b, float a) { surface.stroke(color(r, g, b, a)); }
  public void strokeWeight(float w) { surface.weight(w); }
  public void point(float x, float y) { surface.point(x, y); }
  public void line(float x1, float y1, float x2, float y2) { surface.line(x1, y1, x2, y2); }
  public void rectMode(int mode) { centered = mode == CENTER; }
  public void rect(float x, float y, float w, float h) {
    surface.rect(centered ? x - w / 2 : x, centered ? y - h / 2 : y, w, h);
  }

  public void ellipseMode(int mode) { /* Always CENTER here. */ }
  public void ellipse(float x, float y, float w, float h) { surface.ellipse(x, y, w, h); }
  public void arc(float x, float y, float w, float h, float start, float end) {
    surface.arc(x, y, w, h, start, end);
  }

  public void pushStyle() { surface.save(); }
  public void popStyle() { surface.restore(); centered = false; }
  public void pushMatrix() { surface.save(); }
  public void popMatrix() { surface.restore(); }
  public void translate(float x, float y) { surface.translate(x, y); }
  public void rotate(float angle) { surface.rotate(angle); }
  public void textAlign(int alignment) { surface.align(alignment == CENTER); }
  public void textSize(int size) { surface.font(size, false); }
  public void text(String value, float x, float y) { surface.text(value, x, y); }
  public void text(int value, float x, float y) { text(Integer.toString(value), x, y); }

  public PImage loadImage(String name) {
    return new PImage(surface, name, surface.imageWidth(name), surface.imageHeight(name));
  }

  public PImage get(int x, int y, int w, int h) {
    surface.sample(x, y, w, h);
    return new PImage(surface, "sample", w, h);
  }

  public void tint(float r, float g, float b, float a) { /* All sprites are opaque. */ }
  public void image(PImage img, float x, float y) { image(img, x, y, img.width, img.height); }
  public void image(PImage img, float x, float y, float w, float h) {
    surface.image(img.id, x, y, w, h);
  }
}
