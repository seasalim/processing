package processing.core;

import java.util.Random;

public class PApplet extends PGraphics {
  public static final float PI = (float)Math.PI, TWO_PI = 2 * PI;
  public static final String P3D = "P3D";
  public final PGraphics g = this;
  public final Random rng = new Random();
  public int width, height, frameCount, mouseX, mouseY;
  public boolean mousePressed, keyPressed;
  public char key;

  public void settings() {}
  public void setup() {}
  public void draw() {}
  public void mouseMoved() {}
  public void mousePressed() {}
  public void keyPressed() {}

  // Fisica pointer events are routed by Sketchbook. The browser owns the draw loop.
  public void registerMethod(String event, Object target) {}
  public void smooth() {}
  public void noCursor() {}
  public void frameRate(int rate) { surface.frameRate(rate); }
  public void size(int w, int h, String renderer) { size(w, h); }
  public void size(int w, int h) {
    width = w;
    height = h;
    surface.size(w, h);
  }

  public float random(float high) { return random(0, high); }
  public float random(float low, float high) {
    if (low >= high) return low;
    float value;
    do value = low + rng.nextFloat() * (high - low); while (value == high);
    return value;
  }

  public int abs(int x) { return Math.abs(x); }
  public float sin(float x) { return (float)Math.sin(x); }
  public float cos(float x) { return (float)Math.cos(x); }
  public float sqrt(float x) { return (float)Math.sqrt(x); }
  public String nf(int n, int digits) {
    String s = Integer.toString(n);
    while (s.length() < digits) s = "0" + s;
    return s;
  }

  public void printArray(int[] values) {
    String out = "";
    for (int i = 0; i < values.length; i++) out += "[" + i + "] " + values[i] + "\n";
    surface.output(out);
  }

  // Skip the editor's launch code and diagnostic logging.
  public static void main(String[] args) {}
  public static String[] concat(String[] first, String[] second) { return first; }
  public void print(int number) {}
  public void print(String value) {}
  public void println(String value) {}

  public static class PFont {}
  public PFont loadFont(String id) { return new PFont(); }
  public void textFont(PFont font, int size) { surface.font(size, true); }
  public interface AudioSample { void trigger(); }
  public static class Minim {
    private final PApplet sketch;
    public Minim(PApplet sketch) { this.sketch = sketch; }
    public AudioSample loadSample(String name, int buffer) {
      return () -> sketch.surface.sound(name);
    }
  }
}
