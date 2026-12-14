// A passing signal. Drag a little moon through the lights.
PImage sky;
float[] starX = new float[132];
float[] starY = new float[132];
float[] starSize = new float[132];

void setup() {
  size(960, 540);
  pixelDensity(1);
  noStroke();
  randomSeed(32);
  for (int i = 0; i < starX.length; i++) {
    starX[i] = random(width);
    starY[i] = random(height);
    starSize[i] = .1 + random(1.3);
  }
  sky = createImage(width, height, RGB);
  sky.loadPixels();
  for (int y = 0; y < height; y++) {
    float f = 2.0 * y / height;
    color c = f < 1 ? lerpColor(#251741, #553279, f) : lerpColor(#553279, #F88882, f - 1);
    for (int x = 0; x < width; x++) sky.pixels[y * width + x] = c;
  }
  sky.updatePixels();
}

void oval(float x, float y, float rx, float ry, color shade) {
  fill(shade);
  ellipse(x, y, 2 * rx, 2 * ry);
}

void draw() {
  float t = millis() / 1000.0;
  image(sky, 0, 0);
  fill(#FFE4BE);
  for (int i = 0; i < starX.length; i++) circle(starX[i], starY[i], starSize[i]);

  pushMatrix();
  translate(width * .5, height * (.52 + .045 * sin(t * 1.8)));
  rotate(-.115 + .04 * sin(t));
  scale(min(width * .39, height * .65) / 240);
  oval(0, -55, 112, 82, #18143F);
  oval(0, -59, 105, 72, #86EDE3);
  oval(-33, -88, 46, 15, #D4F5EB);
  oval(0, 10, 236, 82, #1D1A44);
  oval(0, -4, 236, 75, #AB89ED);
  oval(0, -12, 222, 61, #573880);

  for (int i = 0; i < 10; i++) {
    float x = (i - 4.5) * 44;
    float amount = .5 + .5 * cos(i * .77 - t * TWO_PI);
    for (int n = 12; n > 0; n--) {
      fill(#FFBF59, amount * 12);
      circle(x, -8, 26 + n * 3);
    }
    fill(lerpColor(#FF810A, #FFF8BF, amount));
    circle(x, -8, 26);
  }
  popMatrix();

  if (mousePressed) {
    fill(#FFF0D8);
    circle(mouseX, mouseY, height * .2);
  }
}
