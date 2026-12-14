// Sample the displayed pixels, then mask and enlarge the 50-pixel square.
PImage p;
PImage m;

void setup() {
  size(640, 480);
  pixelDensity(1);
  smooth();
  noCursor();
  p = loadImage("harbor.jpg");

  PGraphics mask = createGraphics(50, 50);
  mask.beginDraw();
  mask.background(0);
  mask.noStroke();
  mask.fill(255);
  mask.circle(25, 25, 50);
  mask.endDraw();
  m = mask.get();
  frameRate(60);
}

void draw() {
  image(p, 0, 0, width, height);
  PImage g = get(mouseX - 25, mouseY - 25, 50, 50);
  if (g.width == 50 && g.height == 50) g.mask(m);
  image(g, mouseX - 100, mouseY - 100, 200, 200);
}
