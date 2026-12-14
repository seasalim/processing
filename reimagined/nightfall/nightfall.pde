// Move from left to right to take the city from daylight to dusk.
final int[] COUNTS = { 46, 34, 25, 18 };
final color[] DAY = { #8F97C1, #647DA9, #385588, #1D355F };
final color[] NIGHT = { #67479F, #3A2D74, #1B1848, #0D0D2D };
Block[][] rows = new Block[4][];
float[] starX = new float[255];
float[] starY = new float[255];
float[] starSize = new float[255];
float dusk = .91;
boolean tracking;
int previous;

class Block {
  float tall, wide, roof;
  boolean aerial;
  float[] lights = new float[70];

  Block(int i, int layer) {
    float peak = abs(sin(i * TWO_PI / 12 + layer));
    tall = .075 + peak * .15 + random(.16);
    wide = 1 + random(.27);
    aerial = random(1) > .72;
    roof = random(1);
    for (int j = 0; j < lights.length; j++) lights[j] = random(1);
  }
}

void setup() {
  size(960, 540);
  randomSeed(21);
  for (int i = 0; i < starX.length; i++) {
    starX[i] = random(width);
    starY[i] = random(height * .74);
    starSize[i] = random(1);
  }
  for (int layer = 0; layer < rows.length; layer++) {
    rows[layer] = new Block[COUNTS[layer]];
    for (int i = 0; i < rows[layer].length; i++) rows[layer][i] = new Block(i, layer);
  }
  previous = millis();
}

void mouseMoved() { tracking = true; }
void mouseDragged() { tracking = true; }
void mouseExited() { tracking = false; }

void draw() {
  int now = millis();
  float t = now * .001;
  float target = tracking ? constrain(mouseX / (float)width, 0, 1) : .91 + .085 * sin(t * .28);
  dusk = lerp(dusk, target, 1 - exp(-7 * min(.067, (now - previous) * .001)));
  previous = now;
  sky(t);
  for (int layer = 0; layer < rows.length; layer++) buildings(layer, t);
}

void sky(float t) {
  color[] stops = {
    lerpColor(#33A6F8, #130F47, dusk), lerpColor(#6CD4FC, #5235A2, dusk),
    lerpColor(#B2EDFD, #D253A8, dusk), lerpColor(#FFF6C9, #FF9970, dusk)
  };
  strokeWeight(1);
  for (int y = 0; y < height; y++) {
    float f = min(1, y / (height * .87));
    if (f < .39) stroke(lerpColor(stops[0], stops[1], f / .39));
    else if (f < .69) stroke(lerpColor(stops[1], stops[2], (f - .39) / .30));
    else stroke(lerpColor(stops[2], stops[3], (f - .69) / .31));
    line(0, y, width, y);
  }

  noStroke();
  for (int i = 0; i < starX.length; i++) {
    float x = starX[i], y = starY[i], s = starSize[i];
    float r = (.3 + pow(s, 4) * 1.4) * 1.6;
    fill(255, 255 * dusk * (.5 + .33 * sin(2 * t + 700 * x / width)));
    circle(x, y, 1.6 * r);
    if (s > .965) {
      rect(x - .4, y - 2 * r, .8, 4 * r);
      rect(x - 2 * r, y - .4, 4 * r, .8);
    }
  }

  float x = width * .64;
  float y = height * (.31 + .17 * sin(dusk * PI));
  float r = height * .17;
  fill(#FFAD85, 1.8);
  for (int i = 0; i < 36; i++) circle(x, y, r * (5.5 - i * .1));
  fill(lerpColor(#FFFBD7, #FFDFAA, dusk));
  circle(x, y, 2 * r);

  for (int i = 0; i < 10; i++) {
    float left = ((i * .719 + t * .006) % 1 * 1.5 - .36) * width;
    float top = (.43 + .105 * cos(i * 21)) * height;
    fill(i % 2 == 1 ? #FFD9BD : #FFC2DF, i % 2 == 1 ? 66 : 54);
    rect(left, top, width * (.19 + .1 * sin(i)), height * .006);
    rect(left + width * .04, top - height * .009, width * .08, height * .01);
  }

  float phase = (t + .6) % 8;
  if (phase < 1.6) {
    float sx = width * (.5 - .24 * phase);
    float sy = height * (.06 + .17 * phase);
    for (int i = 0; i <= 100; i++) {
      fill(#FFFDF0, 255 * dusk * sin(phase * PI / 1.6) * (1 - i / 100.0));
      circle(sx + i * .0011 * width, sy - i * .0008 * height, 1.6);
    }
  }
}

void buildings(int layer, float t) {
  Block[] row = rows[layer];
  float step = width / (row.length - 1.0);
  int unit = max(1, round(step * .092));
  color wall = lerpColor(DAY[layer], NIGHT[layer], dusk);
  for (int i = 0; i < row.length; i++) {
    Block b = row[i];
    int x = round(i * step - step / 2);
    int w = ceil(step * b.wide);
    int h = round(height * b.tall * (.88 - layer * .08));
    int top = height - h;
    fill(wall);
    rect(x, top, w, h);
    if (b.roof > .55) rect(x + 2 * unit, top - 2 * unit, w * .5, 2 * unit);
    if (b.aerial) {
      rect(x + w * .4, top - 8 * unit, unit, 8 * unit);
      fill(#FF9786);
      rect(x + w * .4, top - 8 * unit, unit, unit);
    }
    if (layer == 0) continue;

    int k = 0;
    for (float y = top + 2 * unit; y < height; y += 2.35 * unit) {
      for (int col = 1; col < 9; col += 2) {
        float light = b.lights[k++ % b.lights.length];
        if (light > dusk * .48 || light < .025 * (sin(t * 2 + i) + 1)) continue;
        fill(light < .11 ? #FFCE8E : light < .27 ? #DB759B : #7066BA);
        rect(x + round(col * w * .1), round(y), unit * 1.15, unit);
      }
    }
  }
}
