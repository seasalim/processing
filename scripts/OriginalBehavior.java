import java.util.Arrays;
import processing.core.Smoke;

// Exercise the 2015 controls on real Processing surfaces with repeatable launches.
public class OriginalBehavior {
  public static void main(String[] args) {
    try {
      mergesort sort = new mergesort();
      assert Arrays.equals(sort.merge(new int[]{5, 10, 25}, new int[]{1, 15, 30}),
                           new int[]{1, 5, 10, 15, 25, 30});
      checkCountdown();
      checkBox();
      checkGame();
    } catch (Throwable error) {
      error.printStackTrace();
      System.exit(1);
    }
    System.exit(0);
  }

  static void checkCountdown() {
    smpte film = new smpte();
    Smoke.start(film, 2015);
    film.mousePressed = true;
    for (int i = 0; i < 20; i++) film.handleDraw();
    assert film.angle == 0 && film.digit == 10;
    film.mousePressed = false;
    for (int i = 0; i < 64; i++) film.handleDraw();
    assert film.digit == 10;
    film.handleDraw();
    assert film.digit == 9 && film.angle == 0;
  }

  static void checkBox() {
    box2dtest test = new box2dtest();
    Smoke.start(test, 2015);
    for (int i = 0; i < 240; i++) test.handleDraw();
    assert test.get(320, 425) != test.get(320, 250) : "Expected a block resting on the floor";
    test.keyPressed = true;
    for (int i = 0; i < 8; i++) test.handleDraw();
    assert test.get(320, 250) != test.get(320, 425) : "Expected a reset while the key is held";
    assert test.get(320, 425) == test.get(250, 250);
  }

  static void checkGame() {
    angrypigs game = new angrypigs();
    game.muted = true;
    Smoke.start(game, 2015);
    game.handleDraw();
    assert game.wave == 1 && game.score == 1 : "The game starts without a title screen";
    assert game.birds[0].getX() < 700 && game.birds[0].getVelocityX() < 0;

    for (int i = 1; i <= 11; i++) {
      game.mouseX = Math.round(game.birds[0].getX());
      game.mouseY = Math.round(game.birds[0].getY());
      game.mouseMoved();
      game.handleDraw();
      int before = game.score;
      game.mousePressed();
      game.mousePressed();
      assert game.score == before + 100 : "Hit " + i + " changed the score by " + (game.score - before)
          + " with counter " + game.hitCounter[0] + " and " + game.reticle.getTouching().size() + " contacts";
      assert game.birds[0].getVelocityX() == 0 : "A hit stops horizontal motion";
      // Move off the launch point so the next bird makes a new sensor contact.
      game.mouseX = 400;
      game.mouseY = 50;
      game.mouseMoved();
      if (i < 11) for (int n = 0; n < 16; n++) game.handleDraw();
    }
    assert game.wave == 2 && game.current == 0 && game.waveTransition == 60;
    int score = game.score;
    game.handleDraw();
    assert game.score == score && game.waveTransition == 59;

    for (int i = 0; i < 1200 && !game.gameOver; i++) game.handleDraw();
    assert game.gameOver : "Expected a contact with the pigs";
    int best = game.highScore;
    game.key = ' ';
    game.keyPressed();
    assert !game.gameOver && game.score == 0 && game.wave == 1 && game.highScore == best;
  }
}
