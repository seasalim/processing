package processing.core;

public class PImage {
  public final int width, height;
  public final String id;
  final Surface surface;

  PImage(Surface surface, String id, int width, int height) {
    this.surface = surface;
    this.id = id;
    this.width = width;
    this.height = height;
  }

  public void mask(PImage m) {
    surface.mask(m.id);
  }
}
