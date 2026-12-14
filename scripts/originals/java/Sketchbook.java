import fisica.FContact;
import fisica.FContactAdapter;
import fisica.Fisica;
import org.teavm.jso.JSExport;
import processing.core.PApplet;
import processing.core.Surface;

// One Java Mode sketch at a time, driven by the same clock as its reimagining.
public class Sketchbook {
  private final PApplet app;

  @JSExport
  public static Sketchbook open(String id, Surface surface, int seed) {
    PApplet app = switch (id) {
      case "angrypigs" -> new angrypigs();
      case "box2dtest" -> new box2dtest();
      case "buildings" -> new buildings();
      case "circle" -> new circle();
      case "harmonic" -> new harmonic();
      case "lights" -> new lights();
      case "loupe" -> new loupe();
      case "mergesort" -> new mergesort();
      case "nightfall" -> new nightfall();
      case "rain" -> new rain();
      case "smpte" -> new smpte();
      default -> throw new IllegalArgumentException(id);
    };

    app.surface = surface;
    app.rng.setSeed(seed);
    app.settings();
    app.setup();

    // Use Fisica's listener API instead of looking up the callback by reflection.
    if (app instanceof angrypigs game) {
      game.world.setContactListener(new FContactAdapter() {
        public void contactStarted(FContact c) { game.contactStarted(c); }
      });
    }
    return new Sketchbook(app);
  }

  private Sketchbook(PApplet app) { this.app = app; }

  @JSExport
  public void tick() {
    app.frameCount++;
    app.draw();
    if (app instanceof box2dtest box) box.physics.draw();
  }

  @JSExport
  public void move(int x, int y) {
    app.mouseX = x;
    app.mouseY = y;
    if (!app.mousePressed) app.mouseMoved();
    else if (app instanceof angrypigs game) game.world.dragBody(x, y);
  }

  @JSExport
  public void mouse(boolean down) {
    app.mousePressed = down;
    if (app instanceof angrypigs game) {
      if (down) game.world.grabBody(app.mouseX, app.mouseY);
      else game.world.releaseBody();
    }
    if (down) app.mousePressed();
  }

  @JSExport
  public void key(int code, boolean down) {
    app.key = (char)code;
    app.keyPressed = down;
    if (down) app.keyPressed();
  }

  @JSExport
  public boolean gameOver() {
    return app instanceof angrypigs game && game.gameOver;
  }

  @JSExport
  public void dispose() {
    if (app instanceof angrypigs) Fisica.init(null);
  }
}
