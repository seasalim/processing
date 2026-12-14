// A thousand points of light on phase-shifted sine curves.
// Move to bend the wave. Hold the mouse to wind the strands together.
final int STRANDS = 64;
final int SEGMENTS = 180;
float[] xs = new float[SEGMENTS];
float[] ys = new float[SEGMENTS];
float[] starX = new float[255];
float[] starY = new float[255];
float[] starSize = new float[255];

PGraphics light;
PImage sky;
color[] spectrum;
float[] energy = new float[256];
float bend, twist, tension;
float rx, ry;
int previous;
boolean tracking;

void setup() {
  size(960, 540);
  pixelDensity(1);
  rx = width * .42;
  ry = min(height * .38, rx * .65);
  light = createGraphics(width, height);
  sky = createImage(width, height, RGB);
  spectrum = new color[width];
  randomSeed(2015);
  for (int i = 0; i < starX.length; i++) {
    starX[i] = random(width);
    starY[i] = random(height);
    starSize[i] = random(1);
  }
  prepareColors();
  previous = millis();
}

void mouseMoved() { tracking = true; }
void mouseDragged() { tracking = true; }
void mouseExited() { tracking = false; }

void draw() {
  int now = millis();
  float t = now / 1000.0;
  float ease = 1 - exp(-4 * min(.067, (now - previous) / 1000.0));
  previous = now;
  bend = lerp(bend, tracking ? (mouseX / (float)width - .5) * 1.3 : 0, ease);
  twist = lerp(twist, tracking ? (mouseY / (float)height - .5) * 1.4 : 0, ease);
  tension = lerp(tension, mousePressed ? 1 : 0, ease);

  light.beginDraw();
  light.background(0);
  light.translate(width / 2, height / 2);
  for (int i = 0; i < STRANDS; i++) strand(i, t);
  light.endDraw();
  illuminate();

  noStroke();
  for (int i = 0; i < starX.length; i++) {
    float size = starSize[i];
    fill(#DBF5FF, 16 + 110 * sq(size) * (.72 + .28 * sin(t + starX[i])));
    circle(starX[i], starY[i] + 2 * sin(t / 4 + starX[i]), .5 + 1.48 * size);
  }
}

void strand(int index, float t) {
  float u = 2.0 * index / (STRANDS - 1) - 1;
  float phase = .22 * t;
  float sweep = .4 * sin(phase) + bend;
  float fold = .3 * cos(phase * 1.1) + twist;
  float offset = u * (1.08 + .22 * cos(phase) - tension * .55);
  float drift = sin(phase * 1.7 + 2.7 * u) * .26;

  light.noFill();
  light.stroke(255, 56 + 64 * (.5 + .5 * cos(14 * u + phase * 2)));
  light.strokeWeight(.86);
  light.beginShape();
  for (int k = 0; k < SEGMENTS; k++) {
    float a = TWO_PI * k / SEGMENTS;
    xs[k] = rx * (cos(a + sweep * .15) * (.89 + u * .105)
      + .11 * cos(3 * a - offset - phase) + .065 * sin(2 * a + phase));
    ys[k] = ry * (.7 * sin(2 * a + offset + sweep)
      + .19 * sin(3 * a - offset + fold + tension * 2) - .23 * cos(a + drift)
      + .12 * sin(a + offset * 2 + phase) + .06 * u);
    light.vertex(xs[k], ys[k]);
  }
  light.endShape(CLOSE);

  light.noStroke();
  light.fill(240);
  int count = ceil((1000.0 - index) / STRANDS);
  for (int i = 0; i < count; i++) {
    float position = (i / (float)count + index * .618 + t * (.02 + index * .00007)) % 1 * SEGMENTS;
    int k = floor(position);
    int next = (k + 1) % SEGMENTS;
    float x = lerp(xs[k], xs[next], position - k);
    float y = lerp(ys[k], ys[next], position - k);
    light.circle(x, y, 1.94 + .98 * sin(i + 21 * index + t * 1.8));
  }
}

void prepareColors() {
  color[] stops = { #41FFE5, #23DFFF, #5286FF, #A774FF, #F171EE, #FF617E, #FFBC60 };
  for (int x = 0; x < width; x++) {
    float phase = constrain((x - width / 2 + rx) / (2 * rx), 0, 1) * (stops.length - 1);
    int stop = min(floor(phase), stops.length - 2);
    spectrum[x] = lerpColor(stops[stop], stops[stop + 1], phase - stop);
  }

  sky.loadPixels();
  for (int y = 0; y < height; y++) {
    for (int x = 0; x < width; x++) {
      float a = max(0, 1 - dist(x, y, width/2 - rx*.55, height/2 - ry*.13) / (rx*.95));
      float b = max(0, 1 - dist(x, y, width/2 + rx*.22, height/2 + ry*.05) / (rx*1.05));
      float c = max(0, 1 - dist(x, y, width/2 + rx*.73, height/2 + ry*.1) / (rx*.7));
      color base = lerpColor(#080913, #063952, a * .63);
      base = lerpColor(base, #43175B, b * .57);
      sky.pixels[y * width + x] = lerpColor(base, #512333, c * .52);
    }
  }
  // Map the accumulated opacity of overlapping lines back to light intensity.
  for (int i = 0; i < energy.length; i++) energy[i] = -.88 * log(1 - i / 256.0);
}

// Apply the spectrum in a single pass so the strands can cross and glow in Java2D.
void illuminate() {
  light.loadPixels();
  loadPixels();
  int i = 0;
  for (int y = 0; y < height; y++) {
    for (int x = 0; x < width; x++, i++) {
      int bg = sky.pixels[i];
      float power = energy[light.pixels[i] & 255];
      if (power == 0) {
        pixels[i] = bg;
        continue;
      }
      int rgb = spectrum[x];
      int r = min(255, ((bg >> 16) & 255) + int(((rgb >> 16) & 255) * power));
      int g = min(255, ((bg >> 8) & 255) + int(((rgb >> 8) & 255) * power));
      int b = min(255, (bg & 255) + int((rgb & 255) * power));
      pixels[i] = 0xff000000 | r << 16 | g << 8 | b;
    }
  }
  updatePixels();
}
