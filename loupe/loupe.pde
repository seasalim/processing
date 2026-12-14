// Inspect the harbor at 4x. Sample the source image even at the edges.
PImage harbor;
PGraphics lens;
PImage aperture;
final int DIAMETER = 200;
final int ZOOM = 4;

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

void draw() {
  int x = constrain(mouseX, 0, width);
  int y = constrain(mouseY, 0, height);
  int radius = DIAMETER / 2;
  image(harbor, 0, 0, width, height);

  lens.beginDraw();
  lens.image(harbor, radius - x * ZOOM, radius - y * ZOOM, width * ZOOM, height * ZOOM);
  lens.endDraw();
  lens.mask(aperture);
  image(lens, x - radius, y - radius);

  noFill();
  stroke(20, 30, 40);
  strokeWeight(6);
  circle(x, y, DIAMETER);
  stroke(255);
  strokeWeight(2);
  circle(x, y, DIAMETER - 6);
}
