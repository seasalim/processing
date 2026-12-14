// Drag to steer the wind. Each of the thousand drops keeps its own depth.
final int COUNT = 1000;
float[] u = new float[COUNT];
float[] v = new float[COUNT];
float[] depth = new float[COUNT];
float[] hue = new float[COUNT];
PImage sky;
float wind = -.2;
float offset;
int previous;

void setup() {
  size(960, 540);
  pixelDensity(1);
  randomSeed(48);
  for (int i = 0; i < COUNT; i++) {
    u[i] = random(1);
    v[i] = random(1);
    depth[i] = random(1);
    hue[i] = random(1);
  }
  sky = makeSky();
  previous = millis();
}

PImage makeSky() {
  PImage img = createImage(width, height, RGB);
  img.loadPixels();
  for (int y = 0; y < height; y++) {
    float f = 2.0 * y / height;
    color base = f < 1 ? lerpColor(#071435, #123C8A, f) : lerpColor(#123C8A, #1769BB, f - 1);
    for (int x = 0; x < width; x++) {
      float glow = max(0, 1 - dist(x, y, width * .77, height * .87) / (height * .9));
      float haze = max(0, 1 - dist(x, y, width * .25, height * .72) / (height * .79));
      color c = lerpColor(base, #77FFFD, glow * .47);
      img.pixels[y * width + x] = lerpColor(c, #7754EF, haze * .59);
    }
  }
  img.updatePixels();
  return img;
}

void draw() {
  int now = millis();
  float t = now * .001;
  float dt = min(.067, (now - previous) * .001);
  previous = now;
  float target = mousePressed ? (mouseX / (float)width - .5) * 1.6 : 0;
  wind = lerp(wind, target, 1 - exp(-dt * 4.2));
  offset += wind * dt;

  image(sky, 0, 0);
  blendMode(ADD);
  for (int i = 0; i < COUNT; i++) {
    float z = depth[i];
    float speed = .22 + z * z * .98;
    float y = ((v[i] + t * speed) % 1 * 1.35 - .18) * height;
    float x = ((u[i] + offset * speed * height / width) % 1 + 1) % 1 * width;
    float length = (.01 + z * z * z * .19) * height;

    stroke(hue[i] < .66 ? #63C9FF : #9072F6, 25 + 163 * z * z * z);
    strokeWeight(.4 + sq(z * z) * width * .0026);
    line(x - length * wind, y - length, x, y);

    if (hue[i] < .08) {
      noStroke();
      fill(#8FDBFF, 122);
      circle(x, y, z * height * .03 + 2);
    }
  }
  blendMode(BLEND);
}
