import org.jbox2d.common.Vec2;
import org.jbox2d.collision.shapes.PolygonShape;
import org.jbox2d.dynamics.*;

// Positive Y points down, as it does in Processing.
final float SCALE = 30;
World world;
Body block;

void setup() {
  size(640, 480);
  rectMode(CENTER);
  initScene();
}

void initScene() {
  drop(320, 250);
}

void drop(float x, float y) {
  world = new World(new Vec2(0, 10));
  box(width / 2, height - 20, width, 40, BodyType.STATIC);
  block = box(constrain(x, 65, 575), constrain(y, 55, 365), 40, 100, BodyType.DYNAMIC);
  block.setAngularVelocity(x <= width / 2 ? 0.6 : -0.6);
}

Body box(float x, float y, float w, float h, BodyType type) {
  BodyDef body = new BodyDef();
  body.type = type;
  body.position.set(x / SCALE, y / SCALE);

  PolygonShape shape = new PolygonShape();
  shape.setAsBox(w / (2 * SCALE), h / (2 * SCALE));
  Body result = world.createBody(body);
  Fixture fixture = result.createFixture(shape, 1);
  fixture.setRestitution(0.45);
  fixture.setFriction(0.6);

  return result;
}

void draw() {
  world.step(1.0 / 60, 8, 3);
  background(#181A27);
  stroke(#434765);
  strokeWeight(3);
  line(0, height - 40, width, height - 40);

  Vec2 position = block.getPosition();
  noStroke();
  fill(#080A12);
  ellipse(position.x * SCALE, 432, 120 - 40 * position.y * SCALE / 440, 18);
  translate(position.x * SCALE, position.y * SCALE);
  rotate(block.getAngle());
  fill(#B45340);
  rect(5, 3, 40, 100);
  fill(#FF985C);
  rect(0, 0, 40, 100, 3);
  fill(#2A2435);
  circle(0, -31, 10);
}

void keyPressed() {
  initScene();
}

void mousePressed() {
  drop(mouseX, mouseY);
}
