// Both roots of y² = r² − x² form each of the 29 rings.
// Move horizontally for more points, vertically for more twist.
boolean tracking;

void setup() {
  size(960, 540);
  noStroke();
}

void mouseMoved() { tracking = true; }
void mouseDragged() { tracking = true; }
void mouseExited() { tracking = false; }

void draw() {
  background(#FF6D39);
  float t = millis() / 1000.0;
  float radius = min(width * .42, height * .413);
  int count = tracking ? 14 + round(constrain(mouseX / (float)width, 0, 1) * 96) : 62;
  float twist = tracking ? (mouseY / (float)height - .5) * 5 : 1.3;
  translate(width * .5, height * .5);
  rotate(-.65 + .2 * sin(t * .3));

  for (int ring = 0; ring < 29; ring++) {
    float f = ring / 28.0;
    float r = radius * (1 - .7 * f);
    float angle = t * .45 + f * twist;
    float dx = .69 * f * radius * cos(angle);
    float dy = .69 * f * radius * sin(angle);
    float diameter = 2 * constrain(radius * .86 / count, .55, radius * .025) * (1 - f * .5);
    fill(#311425);
    for (int i = 0; i < count; i++) {
      float x = r * cos((i + .5) * PI / count);
      float y = sqrt(max(0, r * r - x * x));
      circle(dx + x, dy + y, diameter);
      circle(dx + x, dy - y, diameter);
    }
  }

  fill(#FFEDC9);
  circle(.69 * radius * cos(t * .45 + twist), .69 * radius * sin(t * .45 + twist), radius * .45);
}
