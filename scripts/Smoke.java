package processing.core;

import java.io.File;
import java.util.Arrays;

// Drive real setup() and draw() calls on the Java2D surface without showing a window.
public class Smoke {
  public static void main(String[] args) {
    try {
      PApplet sketch = (PApplet) Class.forName(args[0]).getConstructor().newInstance();
      sketch.sketchPath();
      sketch.handleSettings();
      sketch.initSurface();
      sketch.randomSeed(args[0].hashCode());
      sketch.handleDraw();
      sketch.mouseX = switch (args[0]) {
        case "nightfall" -> sketch.width * 9 / 10;
        case "buildings" -> sketch.width / 2;
        case "loupe" -> sketch.width * 9 / 20;
        default -> sketch.width * 3 / 4;
      };
      sketch.mouseY = sketch.height / 2;

      // Show the finished merge without a wall-clock delay.
      if (args[0].equals("mergesort")) sketch.millisOffset -= 4000;
      int frames = args[0].equals("smpte") ? 160 : 24;

      for (int frame = 0; frame < frames; frame++) {
        sketch.mousePressed = !args[0].equals("rain") && frame >= 6 && frame < 12;
        sketch.handleDraw();
      }

      PImage image = sketch.get();
      image.loadPixels();

      if (Arrays.stream(image.pixels).allMatch(pixel -> pixel == image.pixels[0])) {
        throw new AssertionError(args[0] + " rendered a blank frame");
      }

      if (!image.save(new File(args[1]).getAbsolutePath())) {
        throw new AssertionError("Could not save " + args[1]);
      }
    } catch (Throwable error) {
      error.printStackTrace();
      System.exit(1);
    }

    System.exit(0);
  }
}
