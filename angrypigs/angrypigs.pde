import org.jbox2d.common.Vec2;
import org.jbox2d.collision.shapes.CircleShape;
import org.jbox2d.collision.shapes.PolygonShape;
import org.jbox2d.dynamics.*;
import org.jbox2d.dynamics.contacts.ContactEdge;

final int MAX_BIRDS = 10;
final int HITS_PER_WAVE = 11;
final int GROUND = 352;
final float SCALE = 32;

World world;
Body[] pigs = new Body[16];
Body[] birds = new Body[MAX_BIRDS];
int[] cooldown = new int[MAX_BIRDS];
int score;
int highScore;
int wave;
int hits;
int transition;
boolean ready = true;
boolean gameOver;

void setup() {
  size(768, 384);
  frameRate(30);
  noCursor();
  textFont(createFont("Monospaced.bold", 16));
  reset();
}

Body box(float x, float y, float w, float h, BodyType type) {
  BodyDef def = new BodyDef();
  def.type = type;
  def.position.set(x / SCALE, y / SCALE);
  Body body = world.createBody(def);

  PolygonShape shape = new PolygonShape();
  shape.setAsBox(w / (2 * SCALE), h / (2 * SCALE));
  body.createFixture(shape, 0.5).setFriction(0.5);

  return body;
}

void reset() {
  gameOver = false;
  score = 0;
  wave = 1;
  hits = 0;
  transition = 0;
  world = new World(new Vec2(0, 640 / SCALE));
  box(width / 2, GROUND + 16, width, 32, BodyType.STATIC);

  for (int i = 0; i < pigs.length; i++) {
    pigs[i] = box(100 + (i % 4) * 31, GROUND - 15 - (i / 4) * 31, 30, 30, BodyType.DYNAMIC);
    pigs[i].setUserData("pig");
  }

  CircleShape circle = new CircleShape();
  circle.m_radius = 10 / SCALE;

  for (int i = 0; i < birds.length; i++) {
    BodyDef def = new BodyDef();
    def.type = BodyType.DYNAMIC;
    def.active = false;
    def.bullet = true;
    birds[i] = world.createBody(def);
    birds[i].createFixture(circle, 100).setRestitution(0.5);
    cooldown[i] = 0;
  }

  launch(0);
}

void launch(int i) {
  Body bird = birds[i];
  bird.setTransform(new Vec2(700 / SCALE, 326 / SCALE), 0);
  bird.setLinearVelocity(new Vec2(-random(275, 400) / SCALE, -random(515, 605) / SCALE));
  bird.setAngularVelocity(0);
  bird.setActive(true);
  bird.setAwake(true);
  cooldown[i] = 0;
}

void addScore(int points) {
  score += points;
  highScore = max(highScore, score);
}

void hit(int i) {
  birds[i].setActive(false);
  cooldown[i] = 15;
  addScore(100);
  hits++;

  if (hits == HITS_PER_WAVE) {
    hits = 0;

    if (wave < MAX_BIRDS) {
      wave++;
      transition = 60;

      for (int j = 0; j < wave; j++) {
        birds[j].setActive(false);
        cooldown[j] = 1 + j * 9;
      }
    }
  }
}

void mousePressed() {
  if (ready || gameOver) {
    ready = false;
    reset();
    playTone(0);
    return;
  }

  if (transition > 0) return;

  playTone(1);

  for (int i = 0; i < wave; i++) {
    Vec2 p = birds[i].getPosition();

    if (birds[i].isActive() && dist(mouseX, mouseY, p.x * SCALE, p.y * SCALE) <= 45) {
      hit(i);
    }
  }
}

void keyPressed() {
  if (key == ' ' && (gameOver || ready)) mousePressed();
  if (key == 'm' || key == 'M') muted = !muted;
}

void updateGame() {
  if (ready || gameOver) return;

  if (transition > 0) {
    transition--;
    return;
  }

  addScore(1);
  world.step(1.0 / 30, 8, 3);

  for (int i = 0; i < wave; i++) {
    Body bird = birds[i];

    if (cooldown[i] > 0) {
      if (--cooldown[i] == 0) launch(i);
      continue;
    }

    for (ContactEdge edge = bird.getContactList(); edge != null; edge = edge.next) {
      if ("pig".equals(edge.other.getUserData()) && edge.contact.isTouching()) {
        gameOver = true;
        playTone(2);
        return;
      }
    }

    if (bird.getPosition().x < -1 || !bird.isAwake()) {
      launch(i);
    }
  }
}

void draw() {
  updateGame();
  landscape();

  for (Body pig : pigs) {
    Vec2 p = pig.getPosition();
    drawPig(p.x * SCALE, p.y * SCALE, pig.getAngle());
  }

  if (ready) {
    drawBird(540, 165 + 10 * sin(frameCount * 0.1));
  } else {
    for (int i = 0; i < wave; i++) {
      Vec2 p = birds[i].getPosition();

      if (birds[i].isActive()) {
        drawBird(p.x * SCALE, p.y * SCALE);
      } else if (transition == 0 && cooldown[i] > 0) {
        noFill();
        stroke(255, 17 * cooldown[i]);
        strokeWeight(4);
        circle(p.x * SCALE, p.y * SCALE, 60 - 3 * cooldown[i]);
      }
    }
  }

  hud();
}
