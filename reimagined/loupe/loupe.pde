// Inspect the harbor at 4x. Sample the source image even at the edges.
PImage harbor;
PGraphics lens;
PImage aperture;
final int DIAMETER = 216;
final int ZOOM = 4;
boolean tracking;

void setup() {
  size(640, 480);
  pixelDensity(1);
  noCursor();
  harbor = loadImage("harbor.jpg");
  lens = createGraphics(DIAMETER, DIAMETER);

  PGraphics mask = createGraphics(DIAMETER, DIAMETER);
  mask.beginDraw();
  mask.background(0);
  mask.noStroke();
  mask.circle(DIAMETER / 2, DIAMETER / 2, DIAMETER);
  mask.endDraw();
  aperture = mask.get();
}

void mouseMoved() { tracking = true; }
void mouseDragged() { tracking = true; }
void mouseExited() { tracking = false; }

void draw() {
  float t = millis() / 1000.0;
  int x = tracking ? constrain(mouseX, 0, width) : round(width * (.45 + .21 * sin(.5 * t)));
  int y = tracking ? constrain(mouseY, 0, height) : round(height * (.47 + .22 * sin(.69 * t)));
  int radius = DIAMETER / 2;
  image(harbor, 0, 0, width, height);

  lens.beginDraw();
  lens.clear();
  lens.image(harbor, radius - x * ZOOM, radius - y * ZOOM, width * ZOOM, height * ZOOM);
  lens.endDraw();
  lens.mask(aperture);
  image(lens, x - radius, y - radius);

  noFill();
  stroke(#14202C);
  strokeWeight(8);
  circle(x, y, DIAMETER * 1.055);
  stroke(#F7F6ED);
  strokeWeight(8);
  circle(x, y, DIAMETER);
}
