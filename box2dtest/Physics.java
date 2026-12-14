import org.jbox2d.collision.AABB;
import org.jbox2d.collision.shapes.PolygonDef;
import org.jbox2d.common.Vec2;
import org.jbox2d.dynamics.Body;
import org.jbox2d.dynamics.BodyDef;
import org.jbox2d.dynamics.World;
import processing.core.PApplet;

// The BoxWrap2D calls used by box2dtest, on the same vintage JBox2D as Fisica.
// World coordinates have their origin at screen center, with positive Y up.
class Physics {
  private static final int SCALE = 10;
  private final PApplet app;
  private final World world;
  private final float cx, cy;
  private float density;
  private Body block;
  private float w, h;

  Physics(PApplet app, int width, int height) {
    this.app = app;
    cx = width * .5f;
    cy = height * .5f;
    Vec2 extent = new Vec2(width / (float)SCALE, height / (float)SCALE);
    world = new World(new AABB(extent.negate(), extent), new Vec2(0, -10), true);
    // The default ten-pixel border is centered on each edge.
    createRect(-5, -5, 5, height + 5);
    createRect(width - 5, -5, width + 5, height + 5);
    createRect(-5, height - 5, width + 5, height + 5);
    createRect(-5, -5, width + 5, 5);
  }

  void setDensity(float value) { density = value; }

  void createRect(float x0, float y0, float x1, float y1) {
    w = x1 - x0;
    h = y1 - y0;
    BodyDef body = new BodyDef();
    body.position.set((x0 + w / 2 - cx) / SCALE, (cy - y0 - h / 2) / SCALE);
    PolygonDef shape = new PolygonDef();
    shape.setAsBox(w / (2 * SCALE), h / (2 * SCALE));
    shape.density = density;
    shape.friction = .4f;
    shape.restitution = .1f;
    block = world.createBody(body);
    block.createShape(shape);
    block.setMassFromShapes();
  }

  private void colors(int r, int g, int b) {
    app.stroke(r, g, b, 255);
    app.fill(r / 2, g / 2, b / 2, 127);
  }

  void draw() {
    world.step(1f / 60, 10);
    colors(127, 229, 127);
    app.rect(-5, -5, 10, app.height + 10);
    app.rect(app.width - 5, -5, 10, app.height + 10);
    app.rect(-5, app.height - 5, app.width + 10, 10);
    app.rect(-5, -5, app.width + 10, 10);

    if (block.isSleeping()) colors(127, 127, 229);
    else colors(229, 229, 229);
    Vec2 p = block.getPosition();
    app.translate(cx + p.x * SCALE, cy - p.y * SCALE);
    app.rotate(-block.getAngle());
    app.rect(-w / 2, -h / 2, w, h);
  }

  void destroy() { /* No registered draw callback to remove in the browser. */ }
}
