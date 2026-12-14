// Merge the two original rows, one tile at a time. Click to replay.
int[] left = { 5, 10, 25 };
int[] right = { 1, 15, 30 };
int[] result;
int[] sourceRow;
int[] sourceIndex;
int started;
final int STEP_MS = 720;

void setup() {
  size(960, 540);
  textFont(createFont("SansSerif.bold", 48));
  textAlign(CENTER, CENTER);
  noStroke();
  result = merge(left, right);
  printArray(result);
  started = millis();
}

int[] merge(int[] a, int[] b) {
  int[] merged = new int[a.length + b.length];
  sourceRow = new int[merged.length];
  sourceIndex = new int[merged.length];
  int i = 0;
  int j = 0;
  for (int k = 0; k < merged.length; k++) {
    boolean fromLeft = j >= b.length || (i < a.length && a[i] <= b[j]);
    sourceRow[k] = fromLeft ? 0 : 1;
    sourceIndex[k] = fromLeft ? i : j;
    merged[k] = fromLeft ? a[i++] : b[j++];
  }
  return merged;
}

void tile(float x, float y, color shade, float unit) {
  fill(shade);
  rect(x - unit * .43, y - unit * .43, unit * .86, unit * .86, unit * .14);
}

void draw() {
  background(#EAEAFD);
  float phase = (millis() - started) / (float)STEP_MS;
  float unit = min(width / 7.65, height / 4.3);
  translate(width * .5, height * .5);
  textSize(unit * .45);

  for (int i = 0; i < result.length; i++) {
    tile((sourceIndex[i] - 1) * unit, (sourceRow[i] - 1.35) * 1.05 * unit, #D8D9F6, unit);
    tile((i - 2.5) * unit, 1.22 * unit, #D8D9F6, unit);
  }

  for (int i = 0; i < result.length; i++) {
    float f = constrain((phase - i - .55) * 1.5, 0, 1);
    float eased = f * f * (3 - 2 * f);
    float x = lerp(sourceIndex[i] - 1, i - 2.5, eased) * unit;
    float y = lerp((sourceRow[i] - 1.35) * 1.05, 1.22, eased) * unit;
    tile(x, y, sourceRow[i] == 0 ? #4D54CD : #FF925A, unit);
    fill(sourceRow[i] == 0 ? #FFFFFF : #301D40);
    text(result[i], x, y - .035 * unit);
  }
}

void mousePressed() { started = millis(); }
