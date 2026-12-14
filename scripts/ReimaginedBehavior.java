import java.util.Arrays;
import org.jbox2d.common.Vec2;

// Run against the classes produced by Processing's own preprocessor.
public class ReimaginedBehavior {
  public static void main(String[] args) {
    checkMerge();
    checkBox();
    checkGame();
  }

  static void checkMerge() {
    mergesort sort = new mergesort();
    assert Arrays.equals(sort.merge(sort.left, sort.right), new int[]{1, 5, 10, 15, 25, 30});
    assert Arrays.equals(sort.merge(new int[]{}, new int[]{2}), new int[]{2});
    assert Arrays.equals(sort.merge(new int[]{1, 3}, new int[]{1, 1, 2}), new int[]{1, 1, 1, 2, 3});
  }

  static void checkBox() {
    box2dtest test = new box2dtest();
    test.width = 640;
    test.height = 480;
    test.initScene();

    for (int i = 0; i < 300; i++) {
      test.world.step(1f / 60, 8, 3);
    }

    float y = test.block.getPosition().y * test.SCALE;
    assert y > 370 && y < 440 : "Expected the block to land on the floor";

    test.keyPressed();
    assert Math.abs(test.block.getPosition().y * test.SCALE - 250) < 0.01;
    test.mouseX = 500;
    test.mouseY = 190;
    test.mousePressed();
    assert Math.abs(test.block.getPosition().x * test.SCALE - 500) < 0.01;
    assert Math.abs(test.block.getPosition().y * test.SCALE - 190) < 0.01;
    assert test.block.getAngularVelocity() < 0;
  }

  static void checkGame() {
    angrypigs game = new angrypigs();
    game.width = 768;
    game.height = 384;
    game.randomSeed(2015);
    game.muted = true;
    game.key = ' ';
    game.keyPressed();
    assert !game.ready && game.wave == 1 && game.score == 0;

    for (int i = 1; i <= 11; i++) {
      game.updateGame();
      Vec2 position = game.birds[0].getPosition();
      game.mouseX = Math.round(position.x * game.SCALE);
      game.mouseY = Math.round(position.y * game.SCALE);
      int before = game.score;
      game.mousePressed();
      game.mousePressed();
      assert game.score == before + 100 : "Award a hit only once";

      if (i < 11) {
        for (int frame = 0; frame < 15; frame++) game.updateGame();
        assert game.birds[0].isActive();
      }
    }

    assert game.wave == 2 && game.transition == 60;

    for (int frame = 0; frame < 70; frame++) game.updateGame();
    assert game.birds[0].isActive() && game.birds[1].isActive();

    for (int frame = 0; frame < 500 && !game.gameOver; frame++) game.updateGame();
    assert game.gameOver : "Unopposed birds should hit the stack";

    int high = game.highScore;
    game.keyPressed();
    assert !game.gameOver && game.wave == 1 && game.score == 0 && game.highScore == high;
  }
}
