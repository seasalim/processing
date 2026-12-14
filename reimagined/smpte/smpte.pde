// A film leader with a 24-frame grain pattern. Hold to stop the film.
PImage grain;
PImage vignette;
float seconds;
int previous;

void setup() {
  size(960, 540);
  pixelDensity(1);
  textFont(createFont("SansSerif.bold", 300));
  textAlign(CENTER);
  randomSeed(16);
  grain = createImage(256, 256, ARGB);
  grain.loadPixels();
  for (int i = 0; i < grain.pixels.length; i++) grain.pixels[i] = color(random(256), 45);
  grain.updatePixels();

  vignette = createImage(width, height, ARGB);
  vignette.loadPixels();
  for (int y = 0; y < height; y++) {
    for (int x = 0; x < width; x++) {
      float r = dist(x, y, width / 2, height / 2);
      float shade = constrain((r - height * .28) / (width * .59 - height * .28), 0, 1);
      vignette.pixels[y * width + x] = color(97, 66, 16, shade * 99);
    }
  }
  vignette.updatePixels();
  previous = millis();
}

void draw() {
  int now = millis();
  if (!mousePressed) seconds += min(.067, (now - previous) * .001);
  previous = now;

  int frame = floor(seconds * 24);
  float shift = sin(frame * 543);
  float radius = height * .406;
  float angle = seconds % 1 * TWO_PI;
  background(#F9C26C);

  pushMatrix();
  translate(width * .5 + shift * .8, height * .5 + cos(frame * 32) * .85);
  noStroke();
  fill(#C6733D, 153);
  arc(0, 0, width * 2, width * 2, -HALF_PI, angle - HALF_PI, PIE);
  stroke(#3E291F);
  strokeWeight(1.4);
  line(-width, 0, width, 0);
  line(0, -height, 0, height);
  line(0, 0, width * sin(angle), -width * cos(angle));

  noFill();
  stroke(#FFF3CC);
  strokeWeight(radius * .022);
  circle(0, 0, 2 * radius);
  circle(0, 0, 1.76 * radius);
  fill(#231B1A);
  textSize(radius * 1.56);
  float fit = min(1, 1.36 * radius / textWidth(str(10 - floor(seconds) % 11)));
  pushMatrix();
  scale(fit, 1);
  text(10 - floor(seconds) % 11, 0, radius * .55);
  popMatrix();
  stroke(#361505, 51);
  strokeWeight(.9);
  line(-.4 * width + shift, -height, -.4 * width + shift, height);
  line(.26 * width + sin(frame), -height, .26 * width + sin(frame), height);
  popMatrix();

  image(vignette, 0, 0);
  for (int x = -128 + round(120 * shift); x < width; x += grain.width) {
    for (int y = 0; y < height; y += grain.height) image(grain, x, y);
  }
}
