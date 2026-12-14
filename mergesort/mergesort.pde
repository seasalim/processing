// The merge step, using the two sorted inputs from the 2015 sketch.
int[] left = { 5, 10, 25 };
int[] right = { 1, 15, 30 };
int[] result;
int started;
final int STEP = 600;

void setup() {
  size(640, 480);
  textAlign(CENTER, CENTER);
  noStroke();
  result = merge(left, right);
  printArray(result);
  started = millis();
}

int[] merge(int[] a, int[] b) {
  int[] merged = new int[a.length + b.length];
  int i = 0;
  int j = 0;

  for (int k = 0; k < merged.length; k++) {
    if (j >= b.length || (i < a.length && a[i] <= b[j])) {
      merged[k] = a[i++];
    } else {
      merged[k] = b[j++];
    }
  }

  return merged;
}

void tile(int value, int x, int y, color shade, boolean taken) {
  fill(shade, taken ? 50 : 255);
  rect(x - 37, y - 37, 74, 74, 12);
  fill(#18182D, taken ? 80 : 255);
  textSize(26);
  text(value, x, y - 2);
}

void draw() {
  background(#FBF7EF);
  int count = min(result.length, (millis() - started) / STEP);
  int a = 0;
  int b = 0;

  for (int k = 0; k < count; k++) {
    boolean fromLeft = a < left.length && left[a] == result[k];
    tile(result[k], 95 + k * 90, 300, fromLeft ? #90B6FF : #FFAC81, false);

    if (fromLeft) {
      a++;
    } else {
      b++;
    }
  }

  for (int i = 0; i < left.length; i++) {
    tile(left[i], 77 + i * 90, 140, #90B6FF, i < a);
    tile(right[i], 383 + i * 90, 140, #FFAC81, i < b);
  }

  fill(#18182D);
  textSize(18);
  text("Merge two sorted lists", width / 2, 50);
  text(count == result.length ? "Click to replay" : "Take the smaller number", width / 2, 410);
}

void mousePressed() {
  started = millis();
}
