package processing.core;

import org.teavm.jso.JSObject;

// Canvas and media callbacks supplied by docs/originals/surface.js.
public interface Surface extends JSObject {
  void size(int w, int h);
  void frameRate(int fps);
  void background(int gray);
  void fill(int argb);
  void stroke(int argb);
  void weight(float value);
  void point(float x, float y);
  void line(float x1, float y1, float x2, float y2);
  void rect(float x, float y, float w, float h);
  void ellipse(float x, float y, float w, float h);
  void arc(float x, float y, float w, float h, float start, float end);
  void save();
  void restore();
  void translate(float x, float y);
  void rotate(float angle);
  void align(boolean center);
  void font(int size, boolean arcade);
  void text(String value, float x, float y);
  void output(String value);
  int imageWidth(String id);
  int imageHeight(String id);
  void sample(int x, int y, int w, int h);
  void mask(String id);
  void image(String id, float x, float y, float w, float h);
  void sound(String id);
}
