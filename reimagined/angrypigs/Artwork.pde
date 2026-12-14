void landscape() {
  background(#80D9F2);
  noStroke();

  for (int i = 0; i < 5; i++) {
    int x = (i * 220 + 1040 - frameCount % 1100) % 1100 - 100;
    int y = 64 + (i % 3) * 42;
    fill(#F8FAE6);
    rect(x, y, 112, 16);
    rect(x + 16, y - 12, 80, 12);
    rect(x + 40, y - 24, 40, 12);
  }

  for (int x = 0; x < width; x += 8) {
    int hill = round(30 * sin(x / 81.0) + 28 * cos(x / 47.0));
    fill(#5BBEAA);
    rect(x, 266 + hill, 8, 150);
    fill(#83D17D);
    rect(x, 303 + 25 * cos(x / 63.0), 8, 100);
    fill(#A95C4A);
    rect(x, GROUND, 8, 32);
    fill(#DB8651);
    rect(x, GROUND + 8, 8, 8 + (x % 24) / 2);
    fill(#CAE562);
    rect(x, GROUND, 8, 8);
  }

  fill(#67334A);
  rect(677, GROUND - 8, 46, 8);
  rect(673, GROUND - 13, 54, 5);
}

void drawPig(float x, float y, float angle) {
  pushMatrix();
  translate(x, y);
  rotate(angle);
  strokeWeight(2);
  stroke(#5B2744);
  fill(#FF98A8);
  rect(-13, -15, 7, 8, 2);
  rect(6, -15, 7, 8, 2);
  rect(-14, -12, 28, 26, 6);
  noStroke();
  fill(#47243C);
  rect(-8, -6, 3, 5);
  rect(5, -6, 3, 5);
  fill(#FF607D);
  rect(-8, 1, 16, 9, 4);
  fill(#672947);
  rect(-5, 4, 3, 3);
  rect(2, 4, 3, 3);
  popMatrix();
}

void drawBird(float x, float y) {
  pushMatrix();
  translate(round(x), round(y));
  noStroke();
  fill(#333259);
  rect(11, -8, 8, 6);
  rect(-13, -10, 28, 20, 7);
  fill(#FFF3C9);
  rect(-12, 1, 20, 7, 3);
  fill(#FFB039);
  rect(-19, -2, 9, 5);
  fill(255);
  rect(-10, -7, 4, 4);
  fill(#6561AD);
  rect(0, -3 - round(5 * sin(frameCount * 0.6)), 12, 8, 3);
  popMatrix();
}

void hud() {
  noStroke();
  textAlign(LEFT, CENTER);
  textSize(16);
  fill(#202348);
  text("WAVE " + nf(wave, 2) + "-" + hits, 16, 20);
  text("SCORE " + nf(score, 6), 305, 20);
  text("BEST " + nf(highScore, 6), 625, 20);
  if (muted) text("MUTED", 174, 20);

  if (ready || gameOver || transition > 0) {
    textAlign(CENTER, CENTER);
    textSize(36);
    text(ready ? "ANGRY PIGS" : gameOver ? "GAME OVER" : "WAVE " + wave, 384, 140);
    textSize(15);
    if (ready) text("Click to start, then click the birds", 384, 200);
    if (gameOver) text("Space or click to restart", 384, 200);
  }

  strokeWeight(2);
  stroke(#202348);
  noFill();
  circle(mouseX, mouseY, 70);
  line(mouseX - 6, mouseY, mouseX + 6, mouseY);
  line(mouseX, mouseY - 6, mouseX, mouseY + 6);
}
