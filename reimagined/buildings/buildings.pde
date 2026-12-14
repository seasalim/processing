// Change the time of day with X and the height of the sine wave with Y.
float[] starX = new float[130];
float[] starY = new float[130];
boolean tracking;
int previous;
float depth = .5;

void setup() {
  size(960, 540);
  noStroke();
  randomSeed(64);
  for (int i = 0; i < starX.length; i++) {
    starX[i] = random(width);
    starY[i] = random(height);
  }
  previous = millis();
}

void mouseMoved() { tracking = true; }
void mouseDragged() { tracking = true; }
void mouseExited() { tracking = false; }

void draw() {
  int now = millis();
  float t = now / 1000.0;
  float day = tracking ? 1 - mouseX / (float)width : .32 + .18 * sin(t * .35);
  float target = tracking ? 1 - mouseY / (float)height : .6 + .2 * sin(t * .64);
  depth = lerp(depth, target, 1 - exp(-7 * min(.067, (now - previous) * .001)));
  previous = now;
  background(lerpColor(#2E2580, #ADCFFF, day));
  fill(#FFF7D5);
  for (int i = 0; i < starX.length; i++) circle(starX[i], starY[i], 1.7);
  circle(.788 * width, .21 * height, height * .234);

  float step = width / 26.0;
  float block = height * .108;
  for (int i = 0; i < 26; i++) {
    int count = 1 + floor(abs(sin(i * TWO_PI / 12)) * (2 + 4 * depth));
    float x = i * step;
    float y = height - block * count;
    fill(#181A54);
    rect(x, y, step + 1, height - y);
    fill(#FFBC76);
    for (int j = 0; j < count; j++) {
      rect(x + step * .18, y + block * (j + .16), step * .64, block * .68);
    }
  }
}
